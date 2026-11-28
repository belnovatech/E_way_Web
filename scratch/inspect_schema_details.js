import fs from 'fs';

const spec = JSON.parse(fs.readFileSync('scratch/openapi_full.json', 'utf8'));

const schemas = ['StartIn', 'PointIn', 'PointUpdateIn', 'AdminCreateIn', 'ProfileIn'];

for (const name of schemas) {
  console.log(`\n================ SCHEMA: ${name} ================`);
  console.log(JSON.stringify(spec.components?.schemas?.[name], null, 2));
}
