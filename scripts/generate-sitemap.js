const { SitemapStream, streamToPromise } = require('sitemap');
const { createWriteStream } = require('fs');
const { resolve } = require('path');

async function generateSitemap() {
  const hostname = 'https://www.noxur05.me';
  
  const urls = [
    {
      url: '/',
      changefreq: 'weekly',
      priority: 1.0,
      lastmod: new Date().toISOString()
    },
  ];

  const stream = new SitemapStream({ hostname });
  const writeStream = createWriteStream(resolve('./public/sitemap.xml'));

  stream.pipe(writeStream);

  urls.forEach(url => {
    stream.write(url);
  });

  stream.end();

  await streamToPromise(stream);
  
  console.log('✅ Sitemap generated successfully at /public/sitemap.xml');
}

function generateRobotsTxt() {
  const robotsContent = `User-agent: *
Allow: /

# Sitemap
Sitemap: https://www.noxur05.me/sitemap.xml
`;

  require('fs').writeFileSync(resolve('./public/robots.txt'), robotsContent);
  console.log('✅ Robots.txt generated successfully at /public/robots.txt');
}

async function main() {
  try {
    await generateSitemap();
    generateRobotsTxt();
    console.log('🎉 SEO files generated successfully!');
  } catch (error) {
    console.error('❌ Error generating SEO files:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { generateSitemap, generateRobotsTxt };