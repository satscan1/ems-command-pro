"""EMS Command Pro: one screen that shows what the other apps share. It only reads."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
import homeassistant.helpers.config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import CARD, CARD_URL, DOMAIN
from .dashboard import async_add_dashboard, async_remove_dashboard

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


def _fingerprint(path: Path) -> str:
    """A short hash of the card, so a changed file is never served from the browser cache."""
    return hashlib.sha1(path.read_bytes()).hexdigest()[:8]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card and load it on every page."""
    integration = await async_get_integration(hass, DOMAIN)
    folder = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths([StaticPathConfig(CARD_URL, str(folder), True)])
    # Version and fingerprint: a browser loads the new file after an update
    tag = await hass.async_add_executor_job(_fingerprint, folder / CARD)
    add_extra_js_url(hass, f"{CARD_URL}/{CARD}?v={integration.version}-{tag}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Only the menu item depends on the entry; the card itself is always served."""
    async_add_dashboard(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    async_remove_dashboard(hass)
    return True
