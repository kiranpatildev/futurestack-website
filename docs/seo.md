# Search indexing

The production canonical origin is `https://futurestack.tech`, centralized in
`src/lib/seo.ts`. Public pages use individual titles, descriptions, canonical URLs,
Open Graph metadata and Twitter cards. The organization and website structured
data uses existing company information. Product and solution pages also include
breadcrumb structured data.

`npm run build` exports `out/robots.txt` and `out/sitemap.xml`. Deploy the complete
`out` directory, including `images/futurestack-social.png`. Run `npm run check:seo`
after the build to validate the exported metadata, sitemap coverage, exclusions,
structured data and image dimensions. `npm run typecheck` checks TypeScript.

The static sitemap includes the homepage, About, Careers, Contact, product and
solution indexes and all product and solution detail pages. Robots.txt also
advertises `/careers-sitemap.xml`, the existing Django sitemap of active jobs.
Keep its Nginx proxy route in place and configure the existing backend
`PUBLIC_SITE_ORIGIN` to the same production origin. Draft, closed and expired
roles continue to follow the existing Django publication rules.

The careers sitemap always includes the public `/careers/` landing page, including
when the database has no jobs or all jobs are inactive. Active job URLs are added
alongside it. This keeps the sitemap valid throughout the hiring cycle.

Application forms, the legacy position wrapper, privacy, terms and the company
redirect retain their existing `noindex` policy and stay outside the sitemap.
Robots.txt allows these pages to be crawled so their `noindex` instructions can be
read. Authentication and private résumé storage remain responsible for private
data access. Robots.txt is a crawler preference and provides no access control.

## Production steps

1. Deploy the export and check that `/robots.txt`, `/sitemap.xml` and
   `/careers-sitemap.xml` return HTTP 200 with their expected text or XML content.
2. Ensure HTTP, the `www` hostname and any public server-IP version redirect to
   the chosen HTTPS origin. Apply those redirects in the actual VPS configuration
   after checking its domains and certificate. Protect staging sites with
   authentication or server-level `X-Robots-Tag: noindex`.
3. Verify the `futurestack.tech` Domain property in Google Search Console using
   the DNS TXT record supplied by Google. This requires access to the domain's
   DNS. No verification secrets are needed by the frontend.
4. Submit `https://futurestack.tech/sitemap.xml` and
   `https://futurestack.tech/careers-sitemap.xml` in Search Console.
5. Use URL Inspection on the homepage and representative product pages. Review
   Page indexing and Core Web Vitals after Google has collected data. Validate
   structured data with Google's Rich Results Test.

Job pages already provide server-rendered content and canonical URLs. Google Jobs
`JobPosting` rich results need validated structured location and remote eligibility
data. The current location field is free text. Add approved structured location
fields before publishing that markup instead of inferring a postal address or
eligible countries from it.

Sitemap submission helps discovery. Google decides whether and when to index each
page. Structured data describes existing content and does not guarantee a rich
result.
