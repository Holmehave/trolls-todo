"""Contract tests for the platform against lightweight HA entity/service doubles."""
import ast
import asyncio
from contextlib import asynccontextmanager
from dataclasses import dataclass, replace
from datetime import date
from enum import IntFlag, StrEnum
from pathlib import Path
from types import SimpleNamespace
import unittest


class Status(StrEnum):
    NEEDS_ACTION = "needs_action"
    COMPLETED = "completed"


class Features(IntFlag):
    UPDATE_TODO_ITEM = 4


@dataclass
class Item:
    uid: str = None
    summary: str = None
    status: Status = None
    due: date = None
    description: str = None


class CoordinatorEntity:
    def __init__(self, coordinator):
        self.coordinator = coordinator
        self.hass = coordinator.hass
        self.writes = 0

    @property
    def available(self):
        return self.coordinator.last_update_success

    def _handle_coordinator_update(self):
        self.writes += 1


class TodoListEntity:
    @property
    def todo_items(self):
        return self._attr_todo_items


class ValidationError(Exception):
    pass


class HomeAssistantError(Exception):
    pass


class Session:
    def __init__(self, coordinator):
        self.coordinator = coordinator
        self.calls = []
        self.status = 200

    @asynccontextmanager
    async def post(self, url, *, json, headers):
        self.calls.append((url, json, headers))
        assert headers == {"Authorization": "Bearer child-token"}
        if self.status == 200:
            task = next(t for c in self.coordinator.data["children"] if c["id"] == json["child_id"]
                        for t in c["tasks"] if t["id"] == json["task_id"])
            task["status"] = "pending" if url.endswith("/complete") else "open"
        async def response_json(**kwargs):
            return {"ok": self.status == 200}
        yield SimpleNamespace(status=self.status, json=response_json, raise_for_status=lambda: None)


class NativeTodoTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        tree = ast.parse(Path("custom_components/familieopgaver/todo.py").read_text())
        body = [node for node in tree.body if isinstance(node, (ast.ClassDef, ast.AsyncFunctionDef))]
        ns = dict(
            CoordinatorEntity=CoordinatorEntity, TodoListEntity=TodoListEntity,
            TodoItem=Item, TodoItemStatus=Status, TodoListEntityFeature=Features,
            callback=lambda f: f, DeviceInfo=lambda **kw: kw, DOMAIN="familieopgaver",
            HomeAssistant=object, ConfigEntry=object, AddConfigEntryEntitiesCallback=object,
            ServiceValidationError=ValidationError, HomeAssistantError=HomeAssistantError,
            asyncio=asyncio, aiohttp=SimpleNamespace(ClientError=type("ClientError", (Exception,), {})), date=date,
            async_get_clientsession=lambda _: self.session,
        )
        exec(compile(ast.Module(body=body, type_ignores=[]), "<todo>", "exec"), ns)
        self.setup_platform = ns["async_setup_entry"]
        self.cls = ns["FamilieopgaverTodoList"]
        self.data = {
            "date": "2026-12-25", "language": "en", "todo_actions": ["complete", "cancel-completion"],
            "members": [{"id": 1, "name": "Alex", "parent": False}, {"id": 2, "parent": True}],
            "children": [{"id": 1, "name": "Alex", "tasks": [
                {"id": 10, "title": "Make bed", "status": "open", "day": "2026-12-25",
                 "period": "morning", "comment": "Fold blanket", "approval": True, "visible_now": False},
                {"id": 11, "title": "Feed cat", "status": "done", "day": "2026-12-25"},
                {"id": 12, "title": "Tomorrow", "status": "open", "day": "2026-12-26"},
            ]}],
        }
        self.listeners = []
        self.entities = []
        self.coordinator = SimpleNamespace(
            data=self.data, url="http://trolls", last_update_success=True,
            hass=object(), async_add_listener=lambda cb: self.listeners.append(cb) or (lambda: None),
        )
        self.entry = SimpleNamespace(entry_id="entry", options={"child_action_token": "child-token"},
                                     async_on_unload=lambda cb: None)
        self.session = Session(self.coordinator)
        async def refresh():
            for entity in self.entities:
                entity._handle_coordinator_update()
        self.coordinator.async_refresh = refresh
        self.entity = self.cls(self.coordinator, self.entry, 1)
        self.entities.append(self.entity)

    async def test_native_items_have_distinct_status_uid_due_and_description(self):
        items = self.entity.todo_items
        self.assertEqual(len(items), 2)
        self.assertEqual(items[0].uid, "1:10:2026-12-25")
        self.assertEqual(items[0].due, date(2026, 12, 25))
        self.assertEqual(items[0].status, Status.NEEDS_ACTION)
        self.assertIn("05:00–11:00", items[0].description)
        self.assertIn("Fold blanket", items[0].description)
        self.assertEqual(items[1].status, Status.COMPLETED)
        self.assertEqual(self.entity.supported_features, Features.UPDATE_TODO_ITEM)

    async def test_complete_and_withdraw_refresh_authoritative_state(self):
        await self.entity.async_update_todo_item(replace(self.entity.todo_items[0], status=Status.COMPLETED))
        self.assertEqual(self.session.calls[0][1], {"child_id": 1, "task_id": 10, "day": "2026-12-25"})
        self.assertEqual(self.entity.todo_items[0].status, Status.COMPLETED)
        self.assertIn("Awaiting parent approval", self.entity.todo_items[0].description)
        await self.entity.async_update_todo_item(replace(self.entity.todo_items[0], status=Status.NEEDS_ACTION))
        self.assertTrue(self.session.calls[-1][0].endswith("/cancel-completion"))
        self.assertEqual(self.entity.todo_items[0].status, Status.NEEDS_ACTION)

    async def test_no_edit_or_reopen_approved_or_stale_occurrence(self):
        first, done = self.entity.todo_items
        for item in (replace(first, summary="Changed"), replace(done, status=Status.NEEDS_ACTION)):
            with self.assertRaises(ValidationError):
                await self.entity.async_update_todo_item(item)
        self.data["date"] = "2026-12-26"
        self.entity._handle_coordinator_update()
        with self.assertRaises(ValidationError):
            await self.entity.async_update_todo_item(replace(first, status=Status.COMPLETED))
        self.assertEqual(self.session.calls, [])

    async def test_read_only_without_token_or_compatible_app(self):
        self.data.pop("todo_actions")
        self.assertEqual(self.entity.supported_features, Features(0))
        self.data["todo_actions"] = ["complete", "cancel-completion"]
        self.entry.options.clear()
        self.assertEqual(self.entity.supported_features, Features(0))
        with self.assertRaises(ValidationError):
            await self.entity.async_update_todo_item(replace(self.entity.todo_items[0], status=Status.COMPLETED))
        self.assertEqual(self.session.calls, [])

    async def test_failed_action_not_optimistically_completed(self):
        self.session.status = 400
        with self.assertRaises(ValidationError):
            await self.entity.async_update_todo_item(replace(self.entity.todo_items[0], status=Status.COMPLETED))
        self.assertEqual(self.entity.todo_items[0].status, Status.NEEDS_ACTION)

    async def test_new_children_create_lists_without_parents_or_duplicates(self):
        added = []
        hass = SimpleNamespace(data={"familieopgaver": {"entry": self.coordinator}})
        await self.setup_platform(hass, self.entry, added.extend)
        self.assertEqual(len(added), 1)
        self.data["members"].append({"id": 3, "name": "Sam", "parent": False})
        self.data["children"].append({"id": 3, "name": "Sam", "tasks": []})
        for listener in self.listeners:
            listener()
            listener()
        self.assertEqual(len(added), 2)
        self.assertEqual(added[1].todo_items, [])
        self.assertTrue(added[1].available)
        self.data["children"].pop()
        self.assertFalse(added[1].available)
