import https from 'https';
import fs from 'fs';

https.get('https://eway-api-33je.onrender.com/v1/openapi.json', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const spec = JSON.parse(data);
      console.log('OpenAPI Title:', spec.info?.title);
      console.log('OpenAPI Version:', spec.info?.version);
      const paths = Object.keys(spec.paths || {});
      console.log('Total Paths:', paths.length);
      
      const summary = {};
      for (const p of paths) {
        summary[p] = Object.keys(spec.paths[p]);
      }
      fs.writeFileSync('scratch/openapi_summary.json', JSON.stringify(summary, null, 2));
      fs.writeFileSync('scratch/openapi_full.json', JSON.stringify(spec, null, 2));
      console.log('Wrote scratch/openapi_summary.json and scratch/openapi_full.json');
      
      // Categorize endpoints
      const categories = {
        auth: [],
        customer: [],
        wallet: [],
        charging: [],
        stations: [],
        admin: [],
        superAdmin: [],
        notifications: [],
        other: []
      };
      
      for (const [path, methods] of Object.entries(summary)) {
        if (path.includes('auth')) categories.auth.push({ path, methods });
        else if (path.includes('customer')) categories.customer.push({ path, methods });
        else if (path.includes('wallet')) categories.wallet.push({ path, methods });
        else if (path.includes('charging') || path.includes('session')) categories.charging.push({ path, methods });
        else if (path.includes('station') || path.includes('zone')) categories.stations.push({ path, methods });
        else if (path.includes('super-admin')) categories.superAdmin.push({ path, methods });
        else if (path.includes('admin')) categories.admin.push({ path, methods });
        else if (path.includes('notification')) categories.notifications.push({ path, methods });
        else categories.other.push({ path, methods });
      }
      
      console.log('\n--- ENDPOINTS BY CATEGORY ---');
      for (const [cat, list] of Object.entries(categories)) {
        console.log(`\n[${cat.toUpperCase()}] (${list.length})`);
        list.forEach(item => console.log(`  ${item.methods.join(', ').toUpperCase()} ${item.path}`));
      }
    } catch (e) {
      console.error('Failed to parse openapi json:', e.message);
    }
  });
}).on('error', err => {
  console.error('Request error:', err.message);
});
