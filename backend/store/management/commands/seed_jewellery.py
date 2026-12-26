import os
from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from store.models import (
    Appointment,
    BoutiqueStore,
    BrandSettings,
    CampaignBanner,
    Category,
    Collection,
    Inquiry,
    NewsletterSubscriber,
    Order,
    OrderItem,
    Product,
    ProductMedia,
    ProductVariant,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Seed initial luxury jewellery catalog, campaigns, boutiques, sample inquiries, orders, and admin account."

    def handle(self, *args, **options):
        # 1. Admin account
        admin_email = os.getenv("SEED_ADMIN_EMAIL", "admin@yourname.com")
        admin_password = os.getenv("SEED_ADMIN_PASSWORD", "Admin@12345")
        if not User.objects.filter(email__iexact=admin_email).exists():
            User.objects.create_superuser(
                username=admin_email,
                email=admin_email,
                password=admin_password,
                first_name="Store",
                last_name="Admin",
            )
            self.stdout.write(self.style.SUCCESS(f"Created admin user: {admin_email} / {admin_password}"))

        # 2. Brand Settings (editable later in Admin Dashboard)
        brand, _ = BrandSettings.objects.get_or_create(pk=1)
        brand.brand_name = "Your Name"
        brand.brand_tagline = "Timeless Fine Jewellery & Bespoke Craftsmanship"
        brand.accent_color = "#81D8D0"
        brand.announcement_enabled = True
        brand.announcement_text = "Complimentary Signature Gift Wrapping & Insured Shipping Across India"
        brand.announcement_link_label = "Explore Gifts"
        brand.announcement_link_url = "/collections?featured=true"
        brand.support_email = "concierge@yourname.com"
        brand.support_phone = "+91 98765 43210"
        brand.support_hours = "Daily, 11:00 AM – 8:00 PM IST"
        brand.whatsapp_number = "+919876543210"
        brand.save()

        # 3. Categories (6 homepage category tiles matching tiffany.co.in)
        cat_specs = [
            ("Necklaces & Pendants", "necklaces-and-pendants", "/images/cat_necklaces.jpg", "jewelry", True, 1),
            ("Bracelets", "bracelets", "/images/cat_bracelets.jpg", "jewelry", True, 2),
            ("Earrings", "earrings", "/images/cat_earrings.jpg", "jewelry", True, 3),
            ("Rings", "rings", "/images/cat_rings.jpg", "jewelry", True, 4),
            ("Watches", "watches", "/images/cat_watches.jpg", "jewelry", True, 5),
            ("Home & Gifts", "home-and-gifts", "/images/cat_home.jpg", "home", True, 6),
        ]
        cats = {}
        for name, slug, img, nav_group, show_home, order in cat_specs:
            obj, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "image_url": img,
                    "nav_group": nav_group,
                    "show_on_homepage": show_home,
                    "sort_order": order,
                    "description": f"Explore our handcrafted {name.lower()} designed with luminous precious metals and ethically sourced stones.",
                },
            )
            cats[slug] = obj

        # 4. Collections
        col_specs = [
            ("Atelier Lock", "atelier-lock", "Inspired by enduring bonds and modern architectural clasps.", "/images/prod_lock_pendant.jpg", True, 1),
            ("Lumière Solitaire", "lumiere-solitaire", "Timeless diamonds cut for extraordinary fire and brilliance.", "/images/prod_solitaire_ring.jpg", True, 2),
            ("Celeste Pavé", "celeste-pave", "Fluid silhouettes hand-set with micro-pavé natural diamonds.", "/images/prod_lock_ring.jpg", True, 3),
            ("Heritage Gold", "heritage-gold", "Sculptural 18K rose and yellow gold essentials for everyday luxury.", "/images/prod_rose_bangle.jpg", True, 4),
            ("Bridal Signatures", "bridal-signatures", "Heirloom rings and bands crafted for life's defining promises.", "/images/prod_bridal_set.jpg", True, 5),
        ]
        cols = {}
        for name, slug, sub, img, feat, order in col_specs:
            obj, _ = Collection.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "subtitle": sub,
                    "description": sub,
                    "image_url": img,
                    "is_featured": feat,
                    "sort_order": order,
                },
            )
            cols[slug] = obj

        # 5. Products
        product_specs = [
            {
                "sku": "YN-LCK-001",
                "name": "Atelier Lock Pendant in 18K Rose Gold, Medium",
                "slug": "atelier-lock-pendant-rose-gold-medium",
                "category": "necklaces-and-pendants",
                "collection": "atelier-lock",
                "price": Decimal("472000.00"),
                "compare_at_price": Decimal("495000.00"),
                "metal_type": "Rose Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("0.58"),
                "metal_weight_grams": Decimal("11.40"),
                "short_description": "An iconic oval lock silhouette accented with hand-set pavé diamonds on a delicate 18K rose gold chain.",
                "description": "Inspired by heritage archival padlocks, the Atelier Lock Pendant celebrates unity and strength. Hand-finished in luminous 18K rose gold and crowned with ethically sourced round brilliant diamonds, this piece transitions seamlessly from sunlit mornings to black-tie evenings.",
                "images": ["/images/prod_lock_pendant.jpg", "/images/prod_lock_closeup.jpg", "/images/cat_necklaces.jpg"],
                "sizes": [("16 in", 4, True), ("18 in", 3, True), ("20 in", 1, True)],
                "featured": True,
                "new": True,
                "bestseller": True,
                "gender": "women",
            },
            {
                "sku": "YN-LCK-002",
                "name": "Celeste Interlocking Ring in 18K Rose Gold",
                "slug": "celeste-interlocking-ring-rose-gold",
                "category": "rings",
                "collection": "celeste-pave",
                "price": Decimal("141000.00"),
                "metal_type": "Rose Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("0.42"),
                "metal_weight_grams": Decimal("6.85"),
                "short_description": "Gracefully intertwined bands traced with shimmering micro-pavé natural diamonds.",
                "description": "Two sculptural arcs meet in harmonious balance inside the Celeste Interlocking Ring. Precision micro-pavé diamonds catch every beam of light, crafted in our master atelier with BIS 750 hallmark certification.",
                "images": ["/images/prod_lock_ring.jpg", "/images/editorial_for_her.jpg"],
                "sizes": [("5", 3, True), ("5.5", 2, True), ("6", 4, True), ("6.5", 0, False), ("7", 0, False)],
                "featured": True,
                "new": True,
                "bestseller": True,
                "gender": "women",
            },
            {
                "sku": "YN-SOL-003",
                "name": "Lumière Round Brilliant Solitaire Ring in Platinum",
                "slug": "lumiere-solitaire-ring-platinum",
                "category": "rings",
                "collection": "lumiere-solitaire",
                "price": Decimal("685000.00"),
                "metal_type": "Platinum",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("1.25"),
                "metal_weight_grams": Decimal("5.60"),
                "short_description": "An extraordinary 1.25-carat round brilliant diamond elevated on a sculpted platinum cathedral band.",
                "description": "Individually selected for superior fire, brilliance, and scintillation, the Lumière Solitaire is hand-set by master gemologists to allow light to enter from every angle. Arrives with GIA & brand authenticity certificates.",
                "images": ["/images/prod_solitaire_ring.jpg", "/images/prod_bridal_set.jpg", "/images/editorial_for_her.jpg"],
                "sizes": [("5", 1, True), ("5.5", 2, True), ("6", 2, True), ("6.5", 1, True), ("7", 0, False)],
                "featured": True,
                "new": False,
                "bestseller": True,
                "gender": "women",
            },
            {
                "sku": "YN-HRG-004",
                "name": "Heritage Hinged Diamond Bangle in 18K Rose Gold",
                "slug": "heritage-hinged-diamond-bangle-rose-gold",
                "category": "bracelets",
                "collection": "heritage-gold",
                "price": Decimal("328000.00"),
                "metal_type": "Rose Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("0.85"),
                "metal_weight_grams": Decimal("18.20"),
                "short_description": "Architectural oval cuff bangle with flush-set diamond channel and seamless concealed clasp.",
                "description": "Designed to be worn solo as a sculptural statement or stacked alongside your signature timepiece, this 18K rose gold hinged bangle glides smoothly onto the wrist and sparkles effortlessly with every gesture.",
                "images": ["/images/prod_rose_bangle.jpg", "/images/cat_bracelets.jpg", "/images/editorial_for_her.jpg"],
                "sizes": [("Small", 2, True), ("Medium", 4, True), ("Large", 1, True)],
                "featured": True,
                "new": True,
                "bestseller": False,
                "gender": "women",
            },
            {
                "sku": "YN-LUM-005",
                "name": "Lumière Pear-Cut Diamond Drop Pendant in White Gold",
                "slug": "lumiere-pear-diamond-drop-pendant",
                "category": "necklaces-and-pendants",
                "collection": "lumiere-solitaire",
                "price": Decimal("245000.00"),
                "metal_type": "White Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("0.64"),
                "metal_weight_grams": Decimal("4.90"),
                "short_description": "Delicate pear-shaped diamond halo suspended gracefully on a fine 18K white gold cable chain.",
                "description": "Feminine, luminous, and remarkably versatile, our pear-cut pendant sits cleanly along the collarbone for effortless everyday sophistication or bridal radiance.",
                "images": ["/images/prod_pear_pendant.jpg", "/images/split_art_of_gifting.jpg"],
                "sizes": [("16 in", 3, True), ("18 in", 3, True)],
                "featured": True,
                "new": False,
                "bestseller": True,
                "gender": "women",
            },
            {
                "sku": "YN-CEL-006",
                "name": "Celeste Baguette Diamond Eternity Band in Platinum",
                "slug": "celeste-baguette-eternity-band-platinum",
                "category": "rings",
                "collection": "bridal-signatures",
                "price": Decimal("295000.00"),
                "metal_type": "Platinum",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("1.10"),
                "metal_weight_grams": Decimal("6.15"),
                "short_description": "Architectural step-cut baguette diamonds aligned in sleek platinum harmony.",
                "description": "Crafted to celebrate milestones and anniversaries, this half-eternity band pairs clean emerald-like flashes with round micro-pavé shoulders for timeless brilliance.",
                "images": ["/images/prod_eternity_band.jpg", "/images/prod_bridal_set.jpg"],
                "sizes": [("5", 2, True), ("5.5", 2, True), ("6", 3, True), ("6.5", 1, True)],
                "featured": True,
                "new": True,
                "bestseller": False,
                "gender": "unisex",
            },
            {
                "sku": "YN-CAT-007",
                "name": "Étoile Pavé Teardrop Pendant in 18K Rose Gold",
                "slug": "etoile-pave-teardrop-pendant",
                "category": "necklaces-and-pendants",
                "collection": "celeste-pave",
                "price": Decimal("389000.00"),
                "metal_type": "Rose Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("1.48"),
                "metal_weight_grams": Decimal("9.30"),
                "short_description": "Double-row pavé diamond teardrop silhouette glowing with dramatic brilliance.",
                "description": "Hand-set with over forty conflict-free round brilliant diamonds, the Étoile Teardrop Pendant is an unmistakable evening heirloom engineered for unmatched sparkle.",
                "images": ["/images/cat_necklaces.jpg", "/images/prod_lock_pendant.jpg"],
                "sizes": [("16 in", 2, True), ("18 in", 2, True)],
                "featured": True,
                "new": True,
                "bestseller": True,
                "gender": "women",
            },
            {
                "sku": "YN-BRD-008",
                "name": "Atelier Signature Bridal Trio Ring Suite",
                "slug": "atelier-signature-bridal-trio-suite",
                "category": "rings",
                "collection": "bridal-signatures",
                "price": Decimal("1250000.00"),
                "metal_type": "Platinum",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("2.40"),
                "metal_weight_grams": Decimal("16.50"),
                "short_description": "Bespoke bridal solitaire paired with matching pavé eternity bands — private consultation available.",
                "description": "Reserved for private commission and bespoke sizing, the Atelier Bridal Trio represents the pinnacle of our high-jewellery craft. Request a private viewing with our Diamond Specialists.",
                "images": ["/images/prod_bridal_set.jpg", "/images/service_concierge.jpg"],
                "sizes": [("Custom", 1, True)],
                "featured": False,
                "new": True,
                "bestseller": False,
                "is_inquiry_only": True,
                "gender": "women",
            },
            {
                "sku": "YN-EAR-009",
                "name": "Celeste Double-Arc Diamond Ear Cuffs",
                "slug": "celeste-double-arc-diamond-ear-cuffs",
                "category": "earrings",
                "collection": "celeste-pave",
                "price": Decimal("184000.00"),
                "metal_type": "Rose Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("0.55"),
                "metal_weight_grams": Decimal("5.10"),
                "short_description": "Sculptural dual-band ear accents lined in radiant micro-pavé diamonds.",
                "description": "Inspired by our signature interlocking motif, these sleek ear pieces frame the silhouette with effortless grace and balanced weight for all-day comfort.",
                "images": ["/images/cat_earrings.jpg", "/images/prod_lock_ring.jpg"],
                "sizes": [("OS", 5, True)],
                "featured": False,
                "new": True,
                "bestseller": False,
                "gender": "women",
            },
            {
                "sku": "YN-WTC-010",
                "name": "Heritage Precision Loupe & Collector Keepsake",
                "slug": "heritage-precision-loupe-collector",
                "category": "watches",
                "collection": "heritage-gold",
                "price": Decimal("92000.00"),
                "metal_type": "Yellow Gold",
                "stone_type": "No Stone",
                "metal_weight_grams": Decimal("42.00"),
                "short_description": "Solid brushed brass and 18K gold-accented collector piece inspired by master watchmakers.",
                "description": "Crafted for horology and fine-jewellery connoisseurs, presented in our signature blue box with a numbered provenance card.",
                "images": ["/images/cat_watches.jpg", "/images/service_concierge.jpg"],
                "sizes": [("OS", 6, True)],
                "featured": False,
                "new": False,
                "bestseller": False,
                "gender": "unisex",
            },
            {
                "sku": "YN-HOM-011",
                "name": "Signature Blue Keepsake Trio Gift Box Set",
                "slug": "signature-blue-keepsake-gift-box-set",
                "category": "home-and-gifts",
                "collection": "heritage-gold",
                "price": Decimal("28500.00"),
                "metal_type": "Sterling Silver",
                "stone_type": "No Stone",
                "metal_weight_grams": Decimal("0.00"),
                "short_description": "Hand-crafted satin-lined collector keepsake boxes finished with crisp white silk ribbons.",
                "description": "Elevate the ritual of gifting and dressing-table storage with our iconic robin's-egg blue keepsake set, crafted with archival linen-textured paper and double-faced white satin ribbon.",
                "images": ["/images/gift_box_editorial.jpg", "/images/cat_home.jpg"],
                "sizes": [("Set of 3", 12, True)],
                "featured": False,
                "new": False,
                "bestseller": True,
                "gender": "unisex",
            },
            {
                "sku": "YN-BRC-012",
                "name": "Atelier Pavé Channel Cuff in 18K Yellow Gold",
                "slug": "atelier-pave-channel-cuff-yellow-gold",
                "category": "bracelets",
                "collection": "atelier-lock",
                "price": Decimal("415000.00"),
                "metal_type": "Yellow Gold",
                "stone_type": "Diamond",
                "diamond_carat": Decimal("1.02"),
                "metal_weight_grams": Decimal("21.40"),
                "short_description": "Bold evening statement cuff illuminating the wrist with precision channel-set diamonds.",
                "description": "Hand-forged in rich 18K yellow gold with a silky satin interior finish and precision hinged closure for lasting comfort and security.",
                "images": ["/images/cat_bracelets.jpg", "/images/prod_rose_bangle.jpg"],
                "sizes": [("Small", 2, True), ("Medium", 2, True), ("Large", 1, True)],
                "featured": False,
                "new": True,
                "bestseller": False,
                "gender": "women",
            },
        ]

        created_products = []
        for spec in product_specs:
            p, created = Product.objects.update_or_create(
                sku=spec["sku"],
                defaults={
                    "name": spec["name"],
                    "slug": spec["slug"],
                    "category": cats[spec["category"]],
                    "collection": cols[spec["collection"]],
                    "price": spec["price"],
                    "compare_at_price": spec.get("compare_at_price"),
                    "metal_type": spec["metal_type"],
                    "stone_type": spec["stone_type"],
                    "diamond_carat": spec.get("diamond_carat"),
                    "metal_weight_grams": spec.get("metal_weight_grams"),
                    "short_description": spec["short_description"],
                    "description": spec["description"],
                    "gender": spec.get("gender", "women"),
                    "is_featured": spec.get("featured", False),
                    "is_new_arrival": spec.get("new", False),
                    "is_bestseller": spec.get("bestseller", False),
                    "is_inquiry_only": spec.get("is_inquiry_only", False),
                    "stock_quantity": sum(s[1] for s in spec["sizes"]),
                },
            )
            if created or not p.media.exists():
                p.media.all().delete()
                for idx, url in enumerate(spec["images"]):
                    ProductMedia.objects.create(
                        product=p,
                        url=url,
                        media_type="image",
                        alt_text=p.name,
                        is_primary=(idx == 0),
                        sort_order=idx,
                    )
            if created or not p.variants.exists():
                p.variants.all().delete()
                for size_label, stock, avail in spec["sizes"]:
                    ProductVariant.objects.create(
                        product=p,
                        size_label=size_label,
                        stock_quantity=stock,
                        is_available=avail,
                    )
            created_products.append(p)

        # 6. Advertising & Editorial Campaign Banners
        if not CampaignBanner.objects.exists():
            banner_specs = [
                ("Love Is a Gift", "Celebrate every radiant chapter with timeless diamonds, sculptural gold, and bespoke craftsmanship.", "hero", "/images/hero_editorial.jpg", "EXPLORE NOW", "/collections", 1),
                ("Gifts for Her", "Timeless icons designed to shine effortlessly from morning light to candlelit evenings.", "editorial_pair", "/images/editorial_for_her.jpg", "SHOP NOW", "/collections?category=rings", 1),
                ("Most Coveted Designs", "Discover our most admired rings, cuffs, and signature bridal creations.", "editorial_pair", "/images/editorial_coveted.jpg", "DISCOVER MORE", "/collections?bestseller=true", 2),
                ("The Art of Gifting", "Celebrate every facet of the ones you love with iconic silhouettes crafted to endure for generations.", "split_story", "/images/split_art_of_gifting.jpg", "EXPLORE THE GIFT GUIDE", "/collections?featured=true", 1),
                ("Book an Appointment", "Receive personalized guidance from our Diamond Specialists inside our private salons or virtually from home.", "split_appointment", "/images/gift_box_editorial.jpg", "BOOK CONSULTATION", "/book-appointment", 1),
                ("At Your Service", "Complimentary styling, bespoke sizing, and dedicated care from our Client Advisors.", "experience_card", "/images/service_concierge.jpg", "Learn More", "/inquire", 1),
                ("Private Consultations", "Experience high jewellery up close in Mumbai, New Delhi, or via video salon.", "experience_card", "/images/editorial_coveted.jpg", "Book Now", "/book-appointment", 2),
                ("The Signature Blue Box", "Every order arrives in our matte robin's-egg blue box, tied with a crisp white satin ribbon.", "experience_card", "/images/exp_blue_box.jpg", "Discover Gifting", "/collections?category=home-and-gifts", 3),
                ("Shop The Perfect Gift", "Curated pieces ready for insured express dispatch.", "promo_pill", "/images/gift_box_editorial.jpg", "Shop Now", "/collections?featured=true", 1),
            ]
            for title, sub, place, img, cta, url, order in banner_specs:
                CampaignBanner.objects.create(
                    title=title,
                    subtitle=sub,
                    placement=place,
                    media_url=img,
                    media_type="image",
                    cta_label=cta,
                    cta_url=url,
                    sort_order=order,
                )

        # 7. Boutique Stores
        if not BoutiqueStore.objects.exists():
            BoutiqueStore.objects.create(
                name="Flagship Salon — Mumbai",
                city="Mumbai",
                address="Level 1, Luxury Pavilion, Bandra Kurla Complex, Mumbai 400051",
                phone="+91 22 4000 1122",
                email="mumbai@yourname.com",
                hours="Daily, 11:00 AM – 9:00 PM",
            )
            BoutiqueStore.objects.create(
                name="Private Atelier — New Delhi",
                city="New Delhi",
                address="Ground Floor, Diplomatic Enclave Promenade, Chanakyapuri, New Delhi 110021",
                phone="+91 11 4000 3344",
                email="delhi@yourname.com",
                hours="Daily, 11:00 AM – 8:30 PM",
            )
            BoutiqueStore.objects.create(
                name="Heritage Lounge — Ahmedabad",
                city="Ahmedabad",
                address="Sindhu Bhavan Boulevard, Bodakdev, Ahmedabad 380054",
                phone="+91 79 4000 5566",
                email="ahmedabad@yourname.com",
                hours="Mon–Sun, 11:00 AM – 8:00 PM",
            )

        # 8. Sample Inquiries, Appointments, Order & Newsletter so Admin Dashboard feels alive
        if not Inquiry.objects.exists():
            Inquiry.objects.create(
                full_name="Ananya Sharma",
                email="ananya.sharma@example.com",
                phone="+91 98201 55443",
                inquiry_type="product",
                preferred_contact="whatsapp",
                product=created_products[0],
                subject="Chain length & engraving availability",
                message="Hello, I would love to know if the Atelier Lock Pendant is available with a 20-inch chain and complimentary engraving.",
                status="new",
                is_read=False,
                source_page="/product/atelier-lock-pendant-rose-gold-medium",
            )
            Inquiry.objects.create(
                full_name="Rohan Mehta",
                email="rohan.mehta@example.com",
                phone="+91 98111 22334",
                inquiry_type="bridal",
                preferred_contact="both",
                product=created_products[2],
                subject="Engagement ring private viewing",
                message="Planning a proposal next month. Would love to compare 1.25ct and 1.5ct solitaire options in Platinum.",
                status="in_progress",
                is_read=True,
                admin_notes="Shared GIA dossiers via WhatsApp; awaiting confirmation for Saturday.",
                source_page="/book-appointment",
            )

        if not Appointment.objects.exists():
            mumbai_store = BoutiqueStore.objects.filter(city="Mumbai").first()
            Appointment.objects.create(
                title="Ms.",
                first_name="Kavya",
                last_name="Patel",
                email="kavya.patel@example.com",
                phone="+91 98790 12345",
                preferred_contact="both",
                preferred_date=date.today() + timedelta(days=3),
                preferred_slot="4:00 PM – 8:00 PM",
                category="Bridal & Engagement",
                collection="Lumière Solitaire",
                store=mumbai_store,
                consultation_type="in_store",
                message="Interested in viewing the bridal trio suite with family.",
                status="pending",
                is_read=False,
            )

        if not Order.objects.exists():
            sample_p = created_products[1]
            order = Order.objects.create(
                customer_name="Priya Kapoor",
                customer_email="priya.kapoor@example.com",
                customer_phone="+91 98220 77889",
                address_line="14 Sea View Residences, Worli",
                city="Mumbai",
                state="Maharashtra",
                postal_code="400018",
                gift_wrap=True,
                gift_message="With love on your milestone anniversary.",
                payment_mode="request",
                subtotal_amount=sample_p.price,
                tax_amount=(sample_p.price * Decimal("0.03") / Decimal("1.03")).quantize(Decimal("0.01")),
                total_amount=sample_p.price,
                status="pending",
                is_read=False,
            )
            OrderItem.objects.create(
                order=order,
                product=sample_p,
                product_name=sample_p.name,
                product_sku=sample_p.sku,
                image_url=sample_p.primary_image_url,
                size_label="6",
                unit_price=sample_p.price,
                quantity=1,
                line_total=sample_p.price,
            )

        NewsletterSubscriber.objects.get_or_create(email="collector@example.com", defaults={"consent": True})

        self.stdout.write(self.style.SUCCESS("Seeded luxury jewellery catalog, campaigns, boutiques, inquiries, appointments & orders!"))
