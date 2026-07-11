import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'src', 'data');
const outputDir = path.join(__dirname, '..', 'supabase', 'migrations');

function escapeString(str) {
  return str.replace(/'/g, "''").replace(/\\/g, '\\\\');
}

function arrayLiteral(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return "'{}'";
  const items = arr.map((item) => `"${escapeString(String(item))}"`).join(',');
  return `'\{${items}\}'`;
}

const shops = JSON.parse(fs.readFileSync(path.join(dataDir, 'shops.json'), 'utf8'));
const reviews = JSON.parse(fs.readFileSync(path.join(dataDir, 'reviews.json'), 'utf8'));
const imagesMap = JSON.parse(fs.readFileSync(path.join(dataDir, 'images.json'), 'utf8'));

let sql = '-- 种子数据\n';
sql += 'TRUNCATE TABLE reviews, shops RESTART IDENTITY;\n\n';

sql += '-- 插入咖啡店\n';
for (const shop of shops) {
  const images = imagesMap[shop.id] || [];
  const values = [
    `'${escapeString(shop.id)}'`,
    `'${escapeString(shop.name)}'`,
    `'${escapeString(shop.address)}'`,
    `'${escapeString(shop.hours)}'`,
    arrayLiteral(shop.tags),
    arrayLiteral(images),
  ].join(', ');
  sql += `INSERT INTO shops (id, name, address, hours, tags, images) VALUES (${values});\n`;
}

sql += '\n-- 插入评价\n';
for (const review of reviews) {
  const values = [
    `'${escapeString(review.id)}'`,
    `'${escapeString(review.shopId)}'`,
    Number(review.rating),
    `'${escapeString(review.comment)}'`,
    `'${escapeString(review.nickname || '')}'`,
    `'${review.date}'`,
  ].join(', ');
  sql += `INSERT INTO reviews (id, shop_id, rating, comment, nickname, date) VALUES (${values});\n`;
}

const outputPath = path.join(outputDir, '0002_seed_data.sql');

if (process.env.STDOUT) {
  process.stdout.write(sql);
} else {
  fs.writeFileSync(outputPath, sql, 'utf8');
  console.log(`种子 SQL 已生成：${outputPath}`);
  console.log(`咖啡店：${shops.length} 家，评价：${reviews.length} 条`);
}
