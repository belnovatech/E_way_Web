import fs from 'fs';

const spec = JSON.parse(fs.readFileSync('scratch/openapi_full.json', 'utf8'));

function inspectPath(path, method) {
  const op = spec.paths[path]?.[method.toLowerCase()];
  if (!op) {
    console.log(`[NOT FOUND] ${method} ${path}`);
    return;
  }
  console.log(`\n=== ${method.toUpperCase()} ${path} ===`);
  console.log('Summary:', op.summary);
  if (op.parameters) {
    console.log('Parameters:', op.parameters.map(p => `${p.name} (${p.in}${p.required ? ', req' : ''})`));
  }
  if (op.requestBody) {
    const schema = op.requestBody.content?.['application/json']?.schema;
    console.log('Request Body Schema:', JSON.stringify(schema, null, 2));
  }
  if (op.responses) {
    console.log('Responses:', Object.keys(op.responses));
    const ok200 = op.responses['200'] || op.responses['201'];
    if (ok200?.content?.['application/json']?.schema) {
      console.log('Response Schema:', JSON.stringify(ok200.content['application/json'].schema, null, 2));
    }
  }
}

inspectPath('/v1/charging/sessions', 'post');
inspectPath('/v1/charging/sessions/{session_id}/stop', 'post');
inspectPath('/v1/admin/charging-points', 'post');
inspectPath('/v1/admin/charging-points/{point_id}', 'patch');
inspectPath('/v1/super-admin/admins', 'post');
inspectPath('/v1/customer/profile', 'patch');
inspectPath('/v1/chargers/{charger_ref}/validate', 'get');
