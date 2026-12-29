"""The dashboard in the sidebar. It is not stored anywhere: it exists while the integration runs and is read-only."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.components import frontend
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.json import json_bytes, json_fragment

from .const import CARD_TYPE, DASHBOARD_ICON, DASHBOARD_URL, TITLE

_LOGGER = logging.getLogger(__name__)

try:  # Home Assistant internals; guarded so a change never breaks the start
    from homeassistant.components.lovelace.const import LOVELACE_DATA
    from homeassistant.components.lovelace.dashboard import LovelaceConfig
except ImportError:  # pragma: no cover
    LOVELACE_DATA = None
    LovelaceConfig = object  # type: ignore[assignment,misc]

MODE = "yaml"  # read-only in the frontend: no edit pencil
CONFIG = {"views": [{"title": TITLE, "panel": True, "cards": [{"type": CARD_TYPE}]}]}


class OwnDashboard(LovelaceConfig):  # type: ignore[misc,valid-type]
    """One panel view holding the card."""

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(hass, DASHBOARD_URL, {"mode": MODE})
        self._json = json_fragment(json_bytes(CONFIG))

    @property
    def mode(self) -> str:
        return MODE

    async def async_get_info(self) -> dict[str, Any]:
        return {"mode": MODE, "views": len(CONFIG["views"])}

    async def async_load(self, force: bool) -> dict[str, Any]:
        return dict(CONFIG)

    async def async_json(self, force: bool) -> Any:
        return self._json


@callback
def async_add_dashboard(hass: HomeAssistant) -> None:
    try:
        if LOVELACE_DATA is None or LOVELACE_DATA not in hass.data:
            _LOGGER.warning("Lovelace is not available; no menu item")
            return
        dashboards = hass.data[LOVELACE_DATA].dashboards
        if isinstance(dashboards.get(DASHBOARD_URL), OwnDashboard):
            return
        if DASHBOARD_URL in dashboards or DASHBOARD_URL in hass.data.get(frontend.DATA_PANELS, {}):
            _LOGGER.info("A dashboard /%s already exists; no menu item added", DASHBOARD_URL)
            return
        dashboards[DASHBOARD_URL] = OwnDashboard(hass)
        frontend.async_register_built_in_panel(
            hass, "lovelace", sidebar_title=TITLE, sidebar_icon=DASHBOARD_ICON, frontend_url_path=DASHBOARD_URL, config={"mode": MODE}, require_admin=False
        )
    except Exception:  # noqa: BLE001 - Home Assistant internals may change
        _LOGGER.warning("Could not add the menu item", exc_info=True)


@callback
def async_remove_dashboard(hass: HomeAssistant) -> None:
    try:
        if LOVELACE_DATA is None or LOVELACE_DATA not in hass.data:
            return
        dashboards = hass.data[LOVELACE_DATA].dashboards
        if isinstance(dashboards.get(DASHBOARD_URL), OwnDashboard):  # never one the user made
            dashboards.pop(DASHBOARD_URL)
            frontend.async_remove_panel(hass, DASHBOARD_URL, warn_if_unknown=False)
    except Exception:  # noqa: BLE001
        _LOGGER.warning("Could not remove the menu item", exc_info=True)
