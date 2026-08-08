import 'dotenv/config';
import { sequelize } from './db.js';

async function seed() {
  try {
    console.log('Seeding database...');
    
    // 1. Categories
    const [catRows] = await sequelize.query(`
      INSERT INTO categories (slug, name, sort_order, active, icon) VALUES
        ('restaurants', 'Restaurants', 1, true, 'utensils'),
        ('electronique', 'Électronique', 2, false, 'smartphone'),
        ('mode', 'Mode & Vêtements', 3, false, 'shirt'),
        ('cosmetique', 'Cosmétique', 4, false, 'sparkles'),
        ('pharmacie', 'Pharmacie', 5, false, 'pill'),
        ('services', 'Services', 6, false, 'briefcase')
      ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, icon = EXCLUDED.icon, active = EXCLUDED.active, sort_order = EXCLUDED.sort_order
      RETURNING id, slug;
    `);
    console.log('Categories seeded.');

    const restaurantCategory = catRows.find(c => c.slug === 'restaurants');
    if (!restaurantCategory) {
      throw new Error('Restaurant category not found or created.');
    }
    const catId = restaurantCategory.id;

    // 2. Merchants
    await sequelize.query(`
      INSERT INTO merchants (id, owner_id, category_id, name, description, phone, city, address, cover_url, hours, status, commission_pct)
      VALUES
        ('11111111-1111-1111-1111-111111111111', null, :catId, 'Chez Diallo', 'Cuisine guinéenne traditionnelle au cœur de Labé.', '224620000011', 'Labé', 'Quartier Tata, Labé', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800', '10h - 22h', 'approuve', 10),
        ('22222222-2222-2222-2222-222222222222', null, :catId, 'Le Foutah Grill', 'Spécialités grillades et plats foulah.', '224620000022', 'Labé', 'Avenue de la République, Labé', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', '11h - 23h', 'approuve', 10)
      ON CONFLICT (id) DO UPDATE SET 
        name = EXCLUDED.name, 
        description = EXCLUDED.description, 
        phone = EXCLUDED.phone, 
        address = EXCLUDED.address, 
        cover_url = EXCLUDED.cover_url, 
        hours = EXCLUDED.hours, 
        status = EXCLUDED.status
    `, { replacements: { catId } });
    console.log('Merchants seeded.');

    // 3. Items
    await sequelize.query(`
      INSERT INTO items (id, merchant_id, category_id, name, description, price_gnf, image_url, available)
      VALUES
        ('33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111', :catId, 'Riz gras au poulet', 'Plat complet : riz, poulet braisé, légumes.', 35000, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600', true),
        ('33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111111', :catId, 'Sauce arachide + riz', 'Sauce arachide maison, viande de boeuf.', 30000, 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=600', true),
        ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', :catId, 'Poulet braisé entier', 'Poulet entier braisé + attiéké + piment.', 80000, 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=600', true),
        ('33333333-3333-3333-3333-333333333334', '22222222-2222-2222-2222-222222222222', :catId, 'Brochettes de boeuf', '5 brochettes + frites + salade.', 45000, 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600', true)
      ON CONFLICT (id) DO UPDATE SET 
        name = EXCLUDED.name, 
        description = EXCLUDED.description, 
        price_gnf = EXCLUDED.price_gnf, 
        image_url = EXCLUDED.image_url, 
        available = EXCLUDED.available
    `, { replacements: { catId } });
    console.log('Items seeded.');

    console.log('✅ Seeding completed successfully.');
  } catch (err) {
    console.error('❌ Error seeding database:', err);
  } finally {
    await sequelize.close();
  }
}

seed();
