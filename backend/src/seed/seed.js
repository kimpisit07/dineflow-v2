/**
 * Seed Script — ใส่ข้อมูลตัวอย่างเข้าฐานข้อมูล
 *
 *   npm run seed          → เพิ่มข้อมูลตัวอย่าง (admin + หมวดหมู่ + เมนู)
 *   npm run seed:destroy  → ล้างข้อมูลทั้งหมด
 *
 * บัญชีแอดมินตัวอย่างที่สร้าง:
 *   email:    admin@dineflow.com
 *   password: 123456
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import MenuItem from '../models/MenuItem.js';

dotenv.config();

const categoriesData = [
  { name: 'ของทานเล่น', order: 1 },
  { name: 'อาหารจานหลัก', order: 2 },
  { name: 'ของหวาน', order: 3 },
  { name: 'เครื่องดื่ม', order: 4 },
];

// image = ชื่อไฟล์รูปที่ต้องนำไปวางใน frontend/src/assets/images/
// (ถ้ายังไม่มีรูป โค้ดจะแสดง Placeholder สวย ๆ ให้อัตโนมัติ)
const menuByCategory = {
  ของทานเล่น: [
    {
      name: 'ปอเปี๊ยะทอด',
      description: 'ปอเปี๊ยะไส้ผักกรอบ ๆ เสิร์ฟพร้อมน้ำจิ้มบ๊วย',
      price: 89,
      image: 'spring-rolls.jpg',
      tags: ['แนะนำ', 'มังสวิรัติ'],
    },
    {
      name: 'ปีกไก่ทอดน้ำปลา',
      description: 'ปีกไก่ทอดกรอบนอกนุ่มใน หอมกระเทียมเจียว',
      price: 129,
      image: 'chicken-wings.jpg',
      tags: ['ยอดนิยม'],
    },
    {
      name: 'เกี๊ยวซ่า',
      description: 'เกี๊ยวซ่าไส้หมูย่างซอสสไตล์ญี่ปุ่น',
      price: 99,
      image: 'gyoza.jpg',
      tags: [],
    },
  ],
  อาหารจานหลัก: [
    {
      name: 'ผัดไทยกุ้งสด',
      description: 'ผัดไทยสูตรต้นตำรับ กุ้งสดตัวโต ไข่ ถั่วงอก',
      price: 149,
      image: 'pad-thai.jpg',
      tags: ['แนะนำ', 'ยอดนิยม'],
    },
    {
      name: 'แกงเขียวหวานไก่',
      description: 'แกงเขียวหวานเข้มข้น เนื้อไก่นุ่ม มะเขือเปราะ',
      price: 139,
      image: 'green-curry.jpg',
      tags: ['เผ็ด'],
    },
    {
      name: 'ข้าวผัดปู',
      description: 'ข้าวผัดเนื้อปูก้อนโต หอมมันปู',
      price: 179,
      image: 'crab-fried-rice.jpg',
      tags: [],
    },
    {
      name: 'สปาเกตตีคาโบนาร่า',
      description: 'เส้นสปาเกตตีคลุกซอสครีมไข่ เบคอนกรอบ',
      price: 159,
      image: 'carbonara.jpg',
      tags: ['ยอดนิยม'],
    },
  ],
  ของหวาน: [
    {
      name: 'บัวลอยไข่หวาน',
      description: 'บัวลอยเผือกในน้ำกะทิหอม ๆ พร้อมไข่หวาน',
      price: 69,
      image: 'bua-loy.jpg',
      tags: [],
    },
    {
      name: 'เค้กช็อกโกแลตลาวา',
      description: 'เค้กช็อกโกแลตร้อน ๆ ไส้ไหลเยิ้ม เสิร์ฟกับไอศกรีม',
      price: 119,
      image: 'lava-cake.jpg',
      tags: ['แนะนำ'],
    },
  ],
  เครื่องดื่ม: [
    {
      name: 'ชาไทยเย็น',
      description: 'ชาไทยสูตรเข้มข้น หวานมัน กลมกล่อม',
      price: 55,
      image: 'thai-tea.jpg',
      tags: ['ยอดนิยม'],
    },
    {
      name: 'มัทฉะลาเต้',
      description: 'มัทฉะเกรดพรีเมียมจากญี่ปุ่น นมสดเย็น ๆ',
      price: 75,
      image: 'matcha-latte.jpg',
      tags: [],
    },
    {
      name: 'น้ำมะนาวโซดา',
      description: 'มะนาวคั้นสดผสมโซดา สดชื่นดับกระหาย',
      price: 49,
      image: 'lime-soda.jpg',
      tags: ['มังสวิรัติ'],
    },
  ],
};

const importData = async () => {
  try {
    await connectDB();

    // ล้างของเก่าก่อน
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      MenuItem.deleteMany(),
    ]);

    // 1) สร้างแอดมิน
    await User.create({
      name: 'ผู้ดูแลร้าน',
      email: 'admin@dineflow.com',
      password: '123456',
      role: 'admin',
    });

    // 2) สร้างหมวดหมู่
    const createdCategories = await Category.insertMany(categoriesData);
    const catMap = new Map(createdCategories.map((c) => [c.name, c._id]));

    // 3) สร้างเมนู โดยผูกกับ category id
    const menuDocs = [];
    for (const [catName, items] of Object.entries(menuByCategory)) {
      for (const item of items) {
        menuDocs.push({ ...item, category: catMap.get(catName) });
      }
    }
    await MenuItem.insertMany(menuDocs);

    console.log('✅ ใส่ข้อมูลตัวอย่างเรียบร้อย!');
    console.log('   👤 แอดมิน: admin@dineflow.com / 123456');
    console.log(`   📂 หมวดหมู่: ${createdCategories.length} | 🍽️  เมนู: ${menuDocs.length}`);
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seed error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      MenuItem.deleteMany(),
    ]);
    console.log('🗑️  ล้างข้อมูลทั้งหมดเรียบร้อย');
    process.exit(0);
  } catch (error) {
    console.error(`❌ ${error.message}`);
    process.exit(1);
  }
};

// เช็ค flag --destroy
if (process.argv.includes('--destroy')) {
  destroyData();
} else {
  importData();
}
