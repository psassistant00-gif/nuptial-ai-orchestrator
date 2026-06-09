"""
Canva MCP integration for PSPL Content Factory.

Creates visual assets by searching PSPL brand templates and populating them
with generated copy. Called after text assets are generated.
"""
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Canva dimension specs
DIMENSIONS = {
    "instagram_reel": "1080x1920",
    "instagram_post": "1080x1080",
    "instagram_story": "1080x1920",
    "pinterest_pin": "1000x1500",
    "linkedin_banner": "1200x628",
    "carousel_slide": "1080x1080",
}

# Brand template search terms — match against PSPL Canva brand templates
TEMPLATE_SEARCH = {
    "pspl_reel_cover": "PSPL reel cover luxury",
    "pspl_carousel": "PSPL carousel editorial",
    "pspl_single": "PSPL single post luxury",
    "ps_reel": "PS founder reel",
    "pinterest_luxury": "PSPL pinterest pin luxury wedding",
    "linkedin_card": "PS LinkedIn thought leadership",
}


def create_instagram_assets(
    brand: str,
    post_type: str,
    copy_data: dict,
    canva_client=None,
) -> dict:
    """
    Create Instagram visual assets in Canva using brand templates.

    Returns dict with design URLs and IDs for download/publishing.
    If canva_client is None (non-MCP context), returns a brief for manual Canva work.
    """
    if canva_client is None:
        return _manual_brief(brand, post_type, copy_data)

    template_key = f"{brand}_{post_type}" if f"{brand}_{post_type}" in TEMPLATE_SEARCH else f"{brand}_single"
    search_term = TEMPLATE_SEARCH.get(template_key, f"{brand.upper()} {post_type}")

    try:
        templates = canva_client.search_brand_templates(search_term)
        if not templates:
            logger.warning(f"No Canva templates found for: {search_term}")
            return _manual_brief(brand, post_type, copy_data)

        template = templates[0]
        design = canva_client.create_design_from_brand_template(
            brand_template_id=template["id"],
            title=f"PSPL_{brand.upper()}_{post_type}_{copy_data.get('date', 'draft')}",
        )

        if post_type == "carousel" and "slides" in copy_data:
            _populate_carousel(canva_client, design["id"], copy_data["slides"])
        elif "caption" in copy_data:
            _populate_single(canva_client, design["id"], copy_data)

        return {
            "design_id": design["id"],
            "design_url": design.get("url"),
            "status": "created",
            "template_used": template["id"],
        }

    except Exception as e:
        logger.error(f"Canva creation failed: {e}")
        return _manual_brief(brand, post_type, copy_data)


def create_pinterest_pins(pins: list[dict], canva_client=None) -> list[dict]:
    """Create Pinterest pin visuals for a batch of pin copy objects."""
    if canva_client is None:
        return [_manual_pinterest_brief(pin) for pin in pins]

    results = []
    for pin in pins:
        try:
            templates = canva_client.search_brand_templates(TEMPLATE_SEARCH["pinterest_luxury"])
            if templates:
                design = canva_client.create_design_from_brand_template(
                    brand_template_id=templates[0]["id"],
                    title=f"PSPL_Pinterest_{pin['title'][:30]}",
                )
                results.append({
                    "pin_title": pin["title"],
                    "design_id": design["id"],
                    "design_url": design.get("url"),
                    "status": "created",
                })
            else:
                results.append(_manual_pinterest_brief(pin))
        except Exception as e:
            logger.error(f"Pinterest pin creation failed: {e}")
            results.append(_manual_pinterest_brief(pin))

    return results


def _populate_carousel(canva_client, design_id: str, slides: list[dict]):
    """Populate carousel slides with generated copy."""
    tx_id = canva_client.start_editing_transaction(design_id)
    operations = []
    for i, slide in enumerate(slides):
        if slide.get("headline"):
            operations.append({
                "type": "replace_text",
                "page_index": i,
                "element_label": "headline",
                "text": slide["headline"],
            })
        if slide.get("body_text"):
            operations.append({
                "type": "replace_text",
                "page_index": i,
                "element_label": "body",
                "text": slide["body_text"],
            })
    if operations:
        canva_client.perform_editing_operations(design_id, tx_id, operations)
    canva_client.commit_editing_transaction(design_id, tx_id)


def _populate_single(canva_client, design_id: str, copy_data: dict):
    """Populate a single-frame design with copy."""
    tx_id = canva_client.start_editing_transaction(design_id)
    ops = []
    if copy_data.get("on_screen_text"):
        for i, text in enumerate(copy_data["on_screen_text"][:2]):
            ops.append({"type": "replace_text", "element_index": i, "text": text})
    if ops:
        canva_client.perform_editing_operations(design_id, tx_id, ops)
    canva_client.commit_editing_transaction(design_id, tx_id)


def _manual_brief(brand: str, post_type: str, copy_data: dict) -> dict:
    return {
        "status": "manual_required",
        "brand": brand,
        "post_type": post_type,
        "dimensions": DIMENSIONS.get(f"instagram_{post_type}", "1080x1080"),
        "template_to_use": TEMPLATE_SEARCH.get(f"{brand}_{post_type}", f"Search: {brand.upper()} {post_type}"),
        "copy_to_populate": copy_data,
        "canva_instructions": f"Open Canva → Brand Templates → Search '{TEMPLATE_SEARCH.get(f'{brand}_{post_type}', brand.upper())}' → Select template → Populate with copy above",
    }


def _manual_pinterest_brief(pin: dict) -> dict:
    return {
        "status": "manual_required",
        "dimensions": DIMENSIONS["pinterest_pin"],
        "template_to_use": TEMPLATE_SEARCH["pinterest_luxury"],
        "title_to_use": pin.get("title"),
        "canva_instructions": "Open Canva → Brand Templates → Search 'PSPL Pinterest' → Populate title and description",
    }
