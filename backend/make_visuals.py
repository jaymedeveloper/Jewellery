"""
Generates cohesive, high-resolution art-directed editorial & category visuals from the
bespoke generated studio photographs so every card, hero, and category tile looks unified
and loads instantaneously with zero broken external links.
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

IMG_DIR = Path(r"e:\Jewellery\frontend\public\images")


def teal_mood_grade(img: Image.Image) -> Image.Image:
    """Apply subtle moody robin's-egg teal luxury grade matching tiffany.co.in category tiles."""
    img = ImageOps.fit(img.convert("RGB"), (900, 900), method=Image.Resampling.LANCZOS)
    img = ImageEnhance.Brightness(img).enhance(0.68)
    img = ImageEnhance.Contrast(img).enhance(1.22)
    r, g, b = img.split()
    r = r.point(lambda p: int(p * 0.72))
    g = g.point(lambda p: min(255, int(p * 0.96 + 10)))
    b = b.point(lambda p: min(255, int(p * 1.02 + 16)))
    return Image.merge("RGB", (r, g, b))


def crop_box(img: Image.Image, left: float, top: float, right: float, bottom: float) -> Image.Image:
    w, h = img.size
    return img.crop((int(w * left), int(h * top), int(w * right), int(h * bottom)))


def main():
    silk = Image.open(IMG_DIR / "editorial_for_her.jpg")
    boxes = Image.open(IMG_DIR / "gift_box_editorial.jpg")
    salon = Image.open(IMG_DIR / "service_concierge.jpg")
    neck = Image.open(IMG_DIR / "cat_necklaces.jpg")
    lock_r = Image.open(IMG_DIR / "prod_lock_ring.jpg")
    lock_p = Image.open(IMG_DIR / "prod_lock_pendant.jpg")

    # 16:9 hero banner: cinematic luminous fine-jewellery campaign
    hero = ImageOps.fit(crop_box(silk, 0.04, 0.14, 0.96, 0.80), (1920, 1080), method=Image.Resampling.LANCZOS)
    hero = ImageEnhance.Brightness(hero).enhance(0.76)
    hero = ImageEnhance.Contrast(hero).enhance(1.10)
    r, g, b = hero.split()
    r = r.point(lambda p: int(p * 0.84))
    g = g.point(lambda p: min(255, int(p * 0.97 + 6)))
    b = b.point(lambda p: min(255, int(p * 1.00 + 8)))
    Image.merge("RGB", (r, g, b)).save(IMG_DIR / "hero_editorial.jpg", quality=92, optimize=True)

    # Editorial split & 2-column grid variants
    coveted = ImageOps.fit(crop_box(salon, 0.05, 0.25, 0.78, 0.96), (1200, 900), method=Image.Resampling.LANCZOS)
    coveted.save(IMG_DIR / "editorial_coveted.jpg", quality=90, optimize=True)

    split_story = ImageOps.fit(crop_box(silk, 0.36, 0.12, 0.98, 0.95), (1200, 960), method=Image.Resampling.LANCZOS)
    split_story.save(IMG_DIR / "split_art_of_gifting.jpg", quality=90, optimize=True)

    # Moody teal-lit "Shop by Category" square tiles
    teal_mood_grade(crop_box(silk, 0.16, 0.26, 0.52, 0.72)).save(IMG_DIR / "cat_rings.jpg", quality=90, optimize=True)
    teal_mood_grade(crop_box(silk, 0.38, 0.16, 0.88, 0.66)).save(IMG_DIR / "cat_bracelets.jpg", quality=90, optimize=True)
    teal_mood_grade(lock_r).save(IMG_DIR / "cat_earrings.jpg", quality=90, optimize=True)
    teal_mood_grade(crop_box(salon, 0.45, 0.42, 0.85, 0.92)).save(IMG_DIR / "cat_watches.jpg", quality=90, optimize=True)
    teal_mood_grade(crop_box(boxes, 0.20, 0.14, 0.82, 0.90)).save(IMG_DIR / "cat_home.jpg", quality=90, optimize=True)

    # Clean square product shots
    ImageOps.fit(crop_box(silk, 0.16, 0.27, 0.47, 0.62), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_solitaire_ring.jpg", quality=90, optimize=True
    )
    ImageOps.fit(crop_box(silk, 0.31, 0.32, 0.62, 0.66), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_eternity_band.jpg", quality=90, optimize=True
    )
    ImageOps.fit(crop_box(silk, 0.40, 0.20, 0.85, 0.64), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_rose_bangle.jpg", quality=90, optimize=True
    )
    ImageOps.fit(crop_box(silk, 0.38, 0.42, 0.72, 0.82), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_pear_pendant.jpg", quality=90, optimize=True
    )
    ImageOps.fit(crop_box(salon, 0.14, 0.40, 0.56, 0.86), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_bridal_set.jpg", quality=90, optimize=True
    )
    ImageOps.fit(crop_box(lock_p, 0.20, 0.28, 0.80, 0.92), (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "prod_lock_closeup.jpg", quality=90, optimize=True
    )

    # Extra bright editorial card for Blue Box experience
    exp_box = ImageOps.fit(boxes, (1200, 900), method=Image.Resampling.LANCZOS)
    exp_box.save(IMG_DIR / "exp_blue_box.jpg", quality=90, optimize=True)

    # Ensure cat_necklaces square crisp
    ImageOps.fit(neck, (900, 900), method=Image.Resampling.LANCZOS).save(
        IMG_DIR / "cat_necklaces.jpg", quality=90, optimize=True
    )

    print("Art-directed luxury visuals generated successfully.")


if __name__ == "__main__":
    main()
