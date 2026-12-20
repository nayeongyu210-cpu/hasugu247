const renderer = require('../lib/renderer.cjs');

module.exports = (req, res) => {
  const q = req.query || {};
  const kind = String(q.kind || 'home');

  try {
    if (kind === 'areas') {
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
      return res.status(200).json(renderer.areaIndex());
    }
    if (kind === 'sitemap') {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.status(200).send(renderer.renderSitemap(String(q.section || '')));
    }
    if (kind === 'rss') {
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.status(200).send(renderer.renderRss());
    }
    if (kind === 'llms') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.status(200).send(renderer.renderLlmsTxt());
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

    if (kind === 'home') return res.status(200).send(renderer.renderHome());
    if (kind === 'directory') return res.status(200).send(renderer.renderDirectory());
    if (kind === 'workcases') return res.status(200).send(renderer.renderWorkcasesList(String(q.sido || ''), q.page, String(q.city || ''), String(q.q || '')));
    if (kind === 'static') return res.status(200).send(renderer.renderStaticPage(String(q.page || 'about')));

    if (kind === 'service') {
      const html = renderer.renderServicePage(String(q.service || ''));
      if (!html) return res.status(404).send('Not Found');
      return res.status(200).send(html);
    }

    if (kind === 'workcase') {
      const html = renderer.renderWorkcaseDetail(String(q.slug || ''));
      if (!html) return res.status(404).send('Not Found');
      return res.status(200).send(html);
    }

    if (kind === 'region') {
      const parsed = renderer.parseRegionRoute(q.path || '');
      if (!parsed) return res.status(404).send('Region Not Found');
      if (parsed.guide) return res.status(200).send(renderer.renderLivingGuide(parsed.guide));
      if (parsed.redirect) {
        res.setHeader('Location', renderer.urlPath(parsed.region, parsed.service));
        return res.status(301).end();
      }
      return res.status(200).send(renderer.renderRegion(parsed.region, parsed.service));
    }

    return res.status(404).send('Not Found');
  } catch (err) {
    console.error(err);
    return res.status(500).send('Internal Server Error');
  }
};
