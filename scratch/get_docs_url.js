import https from 'https';

https.get('https://eway-api-33je.onrender.com/docs', res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    const urlMatches = d.match(/https?:\/\/[^\s"'<>]+\.json/g) || [];
    console.log('JSON URLs found:', urlMatches);
    const relMatches = d.match(/\/[-a-zA-Z0-9_./]+\.json/g) || [];
    console.log('Relative JSON matches:', relMatches);
    // Find SwaggerUIBundle configuration
    const idx = d.indexOf('SwaggerUIBundle');
    if (idx !== -1) {
      console.log('SwaggerUIBundle config:', d.slice(idx, idx + 400));
    } else {
      console.log('HTML snippet:', d.slice(0, 800));
    }
  });
}).on('error', e => console.error(e));
