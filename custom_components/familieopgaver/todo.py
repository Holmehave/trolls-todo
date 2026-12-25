"""Expose each child's daily chores as a standard Home Assistant to-do list."""

from __future__ import annotations

import asyncio
from datetime import date

import aiohttp

from homeassistant.components.todo import TodoItem, TodoListEntity
from homeassistant.components.todo.const import TodoItemStatus, TodoListEntityFeature
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Discover one list per child, including children added after setup."""
    coordinator = hass.data[DOMAIN][entry.entry_id]
    known: set[int] = set()

    @callback
    def add_new_entities() -> None:
        entities = []
        for member in coordinator.data.get("members", []):
            if member.get("parent") or type(member.get("id")) is not int:
                continue
            member_id = member["id"]
            if member_id not in known:
                known.add(member_id)
                entities.append(FamilieopgaverTodoList(coordinator, entry, member_id))
        if entities:
            async_add_entities(entities)

    add_new_entities()
    entry.async_on_unload(coordinator.async_add_listener(add_new_entities))


class FamilieopgaverTodoList(CoordinatorEntity, TodoListEntity):
    """One native to-do list; Trolls remains the source of truth."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:clipboard-check-outline"

    def __init__(self, coordinator, entry, member_id: int) -> None:
        super().__init__(coordinator)
        self._entry = entry
        self._member_id = member_id
        self._attr_unique_id = f"{entry.entry_id}_member_{member_id}_todo"
        self._sync_items()

    def _child(self):
        return next((child for child in self.coordinator.data.get("children", [])
                     if child.get("id") == self._member_id), None)

    @property
    def name(self) -> str:
        return "Opgaver" if self.coordinator.data.get("language") == "da" else "Chores"

    @property
    def device_info(self) -> DeviceInfo:
        child = self._child() or {}
        return DeviceInfo(
            identifiers={(DOMAIN, f"{self._entry.entry_id}_{self._member_id}")},
            name=str(child.get("name", f"Member {self._member_id}")),
            manufacturer="Familieopgaver",
            model="Familiemedlem",
        )

    @property
    def available(self) -> bool:
        return super().available and self._child() is not None

    @property
    def supported_features(self) -> TodoListEntityFeature:
        actions = self.coordinator.data.get("todo_actions", [])
        if (self._entry.options.get("child_action_token")
                and "complete" in actions and "cancel-completion" in actions):
            return TodoListEntityFeature.UPDATE_TODO_ITEM
        return TodoListEntityFeature(0)

    def _occurrences(self):
        child = self._child() or {}
        day = self.coordinator.data.get("date")
        for task in child.get("tasks", []):
            if type(task.get("id")) is not int or task.get("status") not in {"open", "pending", "done"}:
                continue
            task_day = task.get("day", day)
            if task_day != day:
                continue
            try:
                due = date.fromisoformat(task_day)
            except (TypeError, ValueError):
                continue
            occurrence = f"{self._member_id}:{task['id']}:{task_day}"
            yield occurrence, task, due

    def _sync_items(self) -> None:
        danish = self.coordinator.data.get("language") == "da"
        periods = {
            "morning": "05:00–11:00",
            "midday": "11:00–16:00",
            "evening": "16:00–00:00",
        }
        items = []
        for uid, task, due in self._occurrences():
            status = task["status"]
            description = []
            if task.get("comment"):
                description.append(str(task["comment"]))
            if task.get("period") in periods:
                description.append(("Tidsrum: " if danish else "Time slot: ")
                                   + periods[task["period"]])
            if status == "pending":
                description.append("Afventer forældregodkendelse" if danish else "Awaiting parent approval")
            elif status == "open" and task.get("approval"):
                description.append("Kræver forældregodkendelse" if danish else "Requires parent approval")
            items.append(TodoItem(
                uid=uid,
                summary=str(task.get("title") or ""),
                status=TodoItemStatus.NEEDS_ACTION if status == "open" else TodoItemStatus.COMPLETED,
                due=due,
                description="\n".join(description) or None,
            ))
        self._attr_todo_items = items

    @callback
    def _handle_coordinator_update(self) -> None:
        self._sync_items()
        super()._handle_coordinator_update()

    async def async_update_todo_item(self, item: TodoItem) -> None:
        """Submit or withdraw a completion using only the child action token."""
        if not self.available or not self.supported_features:
            raise ServiceValidationError("Enable the child action token and update the Trolls app to use this action.")
        occurrence = next((row for row in self._occurrences() if row[0] == item.uid), None)
        current = next((row for row in self.todo_items or [] if row.uid == item.uid), None)
        if occurrence is None or current is None:
            raise ServiceValidationError("This chore occurrence is no longer available. Refresh the list.")
        _, task, due = occurrence
        if (item.summary != current.summary or item.due != current.due
                or item.description != current.description):
            raise ServiceValidationError("Edit chore names, dates and descriptions in the Trolls app.")
        if item.status == current.status:
            return
        if item.status == TodoItemStatus.COMPLETED:
            action = "complete"
        elif item.status == TodoItemStatus.NEEDS_ACTION and task["status"] == "pending":
            action = "cancel-completion"
        else:
            raise ServiceValidationError("Approved chores cannot be reopened from Home Assistant.")

        token = self._entry.options["child_action_token"]
        session = async_get_clientsession(self.hass)
        try:
            async with asyncio.timeout(15):
                async with session.post(
                    f"{self.coordinator.url}/api/v1/actions/{action}",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"child_id": self._member_id, "task_id": task["id"], "day": due.isoformat()},
                ) as response:
                    if response.status == 400 or response.status == 409:
                        raise ServiceValidationError(
                            "The chore is unavailable, outside its allowed time slot, or already approved."
                        )
                    if response.status in (401, 403):
                        raise ServiceValidationError("Check the configured Trolls child action token.")
                    response.raise_for_status()
                    result = await response.json(content_type=None)
                    if not isinstance(result, dict) or result.get("ok") is not True:
                        raise HomeAssistantError("Trolls did not confirm the action.")
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            raise HomeAssistantError("Unable to reach the Trolls app.") from err

        # No optimistic update: refresh the authoritative status and coin sensors.
        await self.coordinator.async_refresh()
