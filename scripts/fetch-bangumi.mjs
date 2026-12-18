import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'yujok';
const OUT_FILE = path.resolve('src/data/bangumi.json');
const TYPES = [2, 4]; // 2: Anime, 4: Game

async function fetchCollectionsByType(subjectType) {
  const items = [];
  let offset = 0;
  const limit = 50;

  while (true) {
    const url = `https://api.bgm.tv/v0/users/${USERNAME}/collections?subject_type=${subjectType}&limit=${limit}&offset=${offset}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'yujok-blog/2.0 (https://www.yujok.com)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Bangumi HTTP ${res.status} for subject_type=${subjectType}`);
    }
    const json = await res.json();
    const list = Array.isArray(json.data) ? json.data : [];
    items.push(...list);
    if (list.length < limit || items.length >= (json.total ?? items.length)) break;
    offset += limit;
  }
  return items;
}

async function main() {
  try {
    const [anime, game] = await Promise.all(TYPES.map((t) => fetchCollectionsByType(t)));
    const merged = [...anime, ...game].filter((x) => !x.private);
    const payload = {
      username: USERNAME,
      updatedAt: new Date().toISOString(),
      items: merged,
    };
    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2), 'utf8');
    console.log(`Bangumi snapshot updated: ${merged.length} items -> ${OUT_FILE}`);
  } catch (err) {
    console.warn(`Bangumi fetch skipped (${err instanceof Error ? err.message : String(err)})`);
    if (!fs.existsSync(OUT_FILE)) {
      fs.writeFileSync(
        OUT_FILE,
        JSON.stringify({ username: USERNAME, updatedAt: null, items: [] }, null, 2),
        'utf8'
      );
    }
  }
}

main();
