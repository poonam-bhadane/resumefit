/*
 * dictionary.js: the skills library behind ResumeFit.
 *
 * Each entry is ONE skill. Its aliases list every way that skill is written in
 * English and German job posts and resumes. That is what makes cross-language
 * matching work: a resume that says "GDPR" matches a German job post that says
 * "DSGVO", because both aliases belong to the same entry.
 *
 * Alias rules:
 *  - Matching ignores upper/lower case.
 *  - Spaces and hyphens inside an alias are interchangeable ("Tag-Manager",
 *    "Tag Manager" and "TagManager" are the same).
 *  - A leading "~" means "also match inside longer words". This is for German
 *    compound nouns, e.g. "~Datenanalyse" matches "Marketing-Datenanalysen".
 *  - A leading "=" means "match this exact upper/lower case only". Use it for
 *    short names that are also ordinary words, e.g. "=React", "=Excel".
 *  - The alias is shown with the casing written here, so write it the way it
 *    should appear on a resume.
 *
 * To add a skill, copy any line and edit it. Nothing else needs to change.
 */
(function (root) {
  'use strict';

  var ANALYTICS = 'Analytics & measurement';
  var TOOLS = 'Tools & platforms';
  var DATA = 'Data & engineering';
  var MARKETING = 'Marketing & CRM';
  var PRIVACY = 'Privacy & consent';
  var BUSINESS = 'Business & soft skills';
  var LANG = 'Languages & education';

  function e(id, label, cat, aliases, de) {
    return { id: id, label: label, de: de || null, cat: cat, aliases: aliases };
  }

  root.ResumeFitDictionary = [
    // ---- Analytics & measurement ------------------------------------------
    e('web-analytics', 'Web analytics', ANALYTICS, ['Web analytics', 'Digital analytics', '~Webanalyse', 'Web-Analyse', 'Webanalytics', 'Digitale Analyse', 'Digitale Analytik'], 'Webanalyse'),
    e('ga4', 'Google Analytics (GA4)', ANALYTICS, ['Google Analytics 4', 'GA4', 'Google Analytics', 'Universal Analytics']),
    e('adobe-analytics', 'Adobe Analytics', ANALYTICS, ['Adobe Analytics', 'Omniture', 'SiteCatalyst']),
    e('adobe-platform', 'Adobe Experience Platform', ANALYTICS, ['Adobe Experience Platform', 'AEP', 'Adobe Real-Time CDP', 'Real-Time CDP', 'Adobe Experience Cloud']),
    e('adobe-target', 'Adobe Target / Journey Optimizer', ANALYTICS, ['Adobe Target', 'Adobe Journey Optimizer', 'Adobe Campaign']),
    e('customer-journey', 'Customer journey analysis', ANALYTICS, ['Customer Journey Analytics', 'Customer Journeys', 'Customer Journey', 'Journey Analytics', 'User Journey', 'Kundenreise', 'Customer-Journey'], 'Customer Journey'),
    e('attribution', 'Attribution modelling', ANALYTICS, ['Attribution modeling', 'Attribution modelling', 'Marketing Attribution', 'Attributionsmodell', 'Attributionsmodelle', 'Attribution'], 'Attributionsmodelle'),
    e('ab-testing', 'A/B testing', ANALYTICS, ['A/B testing', 'A/B tests', 'A/B test', 'A/B-Test', 'A/B-Tests', 'AB testing', 'Split testing', 'Multivariate testing', 'Experimentation', 'Experimente'], 'A/B-Tests'),
    e('cro', 'Conversion optimisation (CRO)', ANALYTICS, ['Conversion Rate Optimization', 'Conversion Optimization', 'Conversion-Optimierung', 'Conversion Optimierung', 'CRO', 'Conversion Rate'], 'Conversion-Optimierung'),
    e('funnel', 'Funnel analysis', ANALYTICS, ['Funnel analysis', 'Conversion funnel', 'Funnel-Analyse', 'Funnelanalyse', 'Funnel', 'Trichter'], 'Funnel-Analyse'),
    e('kpi', 'KPIs', ANALYTICS, ['Key Performance Indicators', 'KPIs', 'KPI', 'Kennzahlen', 'Kennzahl', 'Leistungskennzahlen', 'Metrics', 'Metriken'], 'KPIs'),
    e('reporting', 'Reporting', ANALYTICS, ['Reporting', 'Berichtswesen', 'Berichterstattung', 'Reportings'], 'Reporting'),
    e('dashboards', 'Dashboards', ANALYTICS, ['Dashboards', 'Dashboard', 'Dashboarding'], 'Dashboards'),
    e('data-viz', 'Data visualisation', ANALYTICS, ['Data visualization', 'Data visualisation', 'Datenvisualisierung', 'Visualisierung'], 'Datenvisualisierung'),
    e('segmentation', 'Customer segmentation', ANALYTICS, ['Customer segmentation', 'Audience segmentation', 'Segmentation', 'Segmentierung', 'Zielgruppensegmentierung', 'Segmente'], 'Segmentierung'),
    e('audiences', 'Audience building', ANALYTICS, ['Audience building', 'Audience management', 'Audience creation', 'Zielgruppen', 'Zielgruppe', 'Zielgruppenansprache'], 'Zielgruppen'),
    e('personalization', 'Personalisation', ANALYTICS, ['Personalization', 'Personalisation', 'Personalisierung', 'Personalisierte'], 'Personalisierung'),
    e('rfm', 'RFM analysis', ANALYTICS, ['RFM']),
    e('cohort', 'Cohort analysis', ANALYTICS, ['Cohort analysis', 'Kohortenanalyse', 'Cohorts', 'Kohorten'], 'Kohortenanalyse'),
    e('clv', 'Customer lifetime value', ANALYTICS, ['Customer Lifetime Value', 'CLTV', 'CLV', 'LTV', 'Lifetime Value', 'Kundenwert'], 'Customer Lifetime Value'),
    e('churn', 'Churn analysis', ANALYTICS, ['Churn prediction', 'Churn', 'Kundenabwanderung', 'Abwanderung'], 'Churn-Analyse'),
    e('statistics', 'Statistics', ANALYTICS, ['Statistical analysis', 'Statistics', 'Statistical', 'Statistik', 'Statistische'], 'Statistik'),
    e('forecasting', 'Forecasting', ANALYTICS, ['Predictive analytics', 'Predictive modelling', 'Forecasting', 'Forecast', 'Prognosen', 'Prognose'], 'Prognosen'),
    e('data-analysis', 'Data analysis', ANALYTICS, ['Data analysis', 'Data analytics', '~Datenanalyse', 'Datenauswertung', 'Analytics'], 'Datenanalyse'),
    e('insights', 'Data-driven insights', ANALYTICS, ['Data-driven', 'Data driven', 'Insights', 'Datengetrieben', 'Datenbasiert', 'Datengestützt', 'Erkenntnisse'], 'Datenbasierte Erkenntnisse'),
    e('measurement-plan', 'Measurement & tracking plan', ANALYTICS, ['Measurement plan', 'Tracking plan', 'Tracking concept', 'Tagging plan', 'Messkonzept', 'Tracking-Konzept', 'Trackingkonzept', 'Tracking-Plan'], 'Messkonzept'),
    e('event-tracking', 'Event tracking', ANALYTICS, ['Event tracking', 'Event-Tracking', 'Tracking implementation', 'Tracking-Implementierung', 'Tracking'], 'Event-Tracking'),
    e('data-layer', 'Data layer', ANALYTICS, ['Event data layer', 'Data layer', 'Datalayer'], 'Data Layer'),
    e('server-side', 'Server-side tracking', ANALYTICS, ['Server-side tracking', 'Server-side tagging', 'Server side tracking', 'sGTM', 'Server-side'], 'Server-Side-Tracking'),

    // ---- Tools & platforms --------------------------------------------------
    e('gtm', 'Google Tag Manager', TOOLS, ['Google Tag Manager', 'GTM', 'Tag Manager', 'Tagmanager', 'Tag management', 'Tag-Management']),
    e('tealium', 'Tealium', TOOLS, ['Tealium iQ', 'Tealium', 'AudienceStream', 'EventStream', 'utag']),
    e('adobe-launch', 'Adobe Launch (Tags)', TOOLS, ['Adobe Launch', 'Adobe Tags', 'Experience Platform Launch', 'DTM']),
    e('looker', 'Looker Studio', TOOLS, ['Looker Studio', 'Google Data Studio', 'Data Studio', 'Looker']),
    e('tableau', 'Tableau', TOOLS, ['Tableau']),
    e('powerbi', 'Power BI', TOOLS, ['Power BI', 'PowerBI']),
    e('excel', 'Excel / Google Sheets', TOOLS, ['Microsoft Excel', '=Excel', 'Google Sheets']),
    e('cdp', 'Customer Data Platform (CDP)', TOOLS, ['Customer Data Platforms', 'Customer Data Platform', 'Composable CDP', 'CDPs', 'CDP', 'Kundendatenplattform', 'Twilio Segment', 'RudderStack', 'mParticle'], 'Customer Data Platform (CDP)'),
    e('reverse-etl', 'Reverse ETL', TOOLS, ['Reverse ETL', 'Reverse-ETL', 'Hightouch', '=Census']),
    e('dmp', 'Data management platform (DMP)', TOOLS, ['Data Management Platform', 'DMP']),
    e('jira', 'Jira / Confluence', TOOLS, ['Jira', 'Confluence', 'Atlassian']),

    // ---- Data & engineering -------------------------------------------------
    e('sql', 'SQL', DATA, ['PostgreSQL', 'SQL Server', 'T-SQL', 'MySQL', 'Postgres', 'SQL']),
    e('python', 'Python', DATA, ['Python', 'pandas', 'Jupyter']),
    e('bigquery', 'BigQuery', DATA, ['Google BigQuery', 'BigQuery', 'Big Query']),
    e('lakehouse-tools', 'Snowflake / Databricks', DATA, ['Snowflake', 'Databricks']),
    e('aws', 'AWS', DATA, ['Amazon Web Services', 'Amazon Redshift', 'DynamoDB', 'CloudFront', 'Kinesis', 'Athena', 'Lambda', 'Redshift', 'AWS', '=Glue', 'S3']),
    e('azure-gcp', 'Azure / Google Cloud', DATA, ['Google Cloud Platform', 'Microsoft Azure', 'Google Cloud', 'Azure', 'GCP']),
    e('etl', 'ETL / data pipelines', DATA, ['Data integration', 'Data pipelines', 'Data pipeline', 'Datenintegration', 'Datenpipelines', 'Datenpipeline', 'Datenaufbereitung', 'ETL', 'ELT'], 'ETL / Datenpipelines'),
    e('dwh', 'Data warehouse / lakehouse', DATA, ['Data warehousing', 'Data warehouse', 'Data Lakehouse', 'Datawarehouse', 'Data lake', 'Lakehouse', 'Iceberg', 'Datenbank', 'DWH'], 'Data Warehouse'),
    e('dbt-airflow', 'dbt / Airflow', DATA, ['Apache Airflow', 'Airflow', 'dbt']),
    e('apis', 'APIs & integrations', DATA, ['REST API', 'REST-API', 'Webhooks', 'Schnittstellen', 'Schnittstelle', 'APIs', 'API'], 'APIs & Schnittstellen'),
    e('javascript', 'JavaScript', DATA, ['JavaScript', 'TypeScript', 'Node.js']),
    e('html-css', 'HTML / CSS', DATA, ['HTML', 'CSS']),
    e('git', 'Git / version control', DATA, ['Version control', 'Versionsverwaltung', 'GitHub', 'GitLab', 'Git']),
    e('identity', 'Identity resolution', DATA, ['Identity resolution', 'Identity graph', 'Identitätsauflösung', 'Single customer view', 'Unified profiles', 'Unified profile', 'Customer 360', '360° view', 'Kundenprofil'], 'Identity Resolution'),
    e('data-governance', 'Data governance & quality', DATA, ['Data governance', 'Data-Governance', 'Data quality', 'Datenqualität', 'Data catalog', 'Master data', 'Stammdaten'], 'Datenqualität'),

    // ---- Marketing & CRM ----------------------------------------------------
    e('salesforce', 'Salesforce / Marketing Cloud', MARKETING, ['Salesforce Marketing Cloud', 'Marketing Cloud', 'Salesforce', 'SFMC', 'Pardot']),
    e('hubspot', 'HubSpot', MARKETING, ['HubSpot']),
    e('braze', 'Braze / Iterable / Klaviyo', MARKETING, ['Braze', 'Iterable', 'Klaviyo', 'Emarsys', 'Mailchimp', 'CleverReach']),
    e('marketing-automation', 'Marketing automation', MARKETING, ['Marketing automation', 'Marketing-Automation', 'Marketing Automatisierung', 'Journey orchestration', 'Lifecycle marketing', 'CRM marketing', 'Kampagnenautomatisierung'], 'Marketing Automation'),
    e('crm', 'CRM', MARKETING, ['Customer Relationship Management', 'CRM-Systeme', 'CRM-System', 'Kundenbeziehungsmanagement', 'CRM']),
    e('email-marketing', 'Email marketing', MARKETING, ['Email marketing', 'E-Mail-Marketing', 'E-Mail Marketing', 'Newsletter-Marketing', 'Newslettermarketing', 'E-Mail-Kampagnen', 'Newsletter'], 'E-Mail-Marketing'),
    e('seo', 'SEO', MARKETING, ['Search engine optimization', 'Suchmaschinenoptimierung', 'SEO']),
    e('sea', 'SEA / Google Ads', MARKETING, ['Search engine advertising', 'Suchmaschinenwerbung', 'Google Ads', 'Paid search', 'AdWords', 'SEA', 'SEM']),
    e('paid-media', 'Performance marketing / paid media', MARKETING, ['Performance marketing', 'Performance-Marketing', 'Paid media', 'Paid social', 'Meta Ads', 'Facebook Ads', 'LinkedIn Ads', 'TikTok Ads', 'Social Ads', 'Online-Marketing', 'Online marketing'], 'Performance-Marketing'),
    e('campaigns', 'Campaign management', MARKETING, ['Campaign management', 'Campaign performance', 'Kampagnenmanagement', 'Campaigns', 'Kampagnen'], 'Kampagnenmanagement'),
    e('ecommerce', 'E-commerce', MARKETING, ['E-commerce', 'Ecommerce', 'Online shop', 'Onlineshop', 'Online-Shop', 'Shopify', 'Magento', 'Shopware'], 'E-Commerce'),
    e('martech', 'Marketing technology (MarTech)', MARKETING, ['Marketing technology', 'Marketing-Technologie', 'Marketing Technologie', 'MarTech', 'Mar-Tech'], 'Marketing-Technologie'),

    // ---- Privacy & consent --------------------------------------------------
    e('gdpr', 'GDPR / data privacy', PRIVACY, ['Datenschutz-Grundverordnung', 'Data protection', 'Data privacy', 'datenschutzkonform', 'Datenschutz', 'GDPR', 'DSGVO', 'CCPA', 'TTDSG', 'TDDDG', 'ePrivacy', 'Privacy'], 'DSGVO / Datenschutz'),
    e('consent', 'Consent management (CMP)', PRIVACY, ['Consent Management Platform', 'Consent management', 'Consent-Management', 'Einwilligungsmanagement', 'Cookie banner', 'Cookie-Banner', 'Consent Mode', 'Cookiebot', 'Usercentrics', 'OneTrust', 'Einwilligung', 'CMP'], 'Consent Management'),
    e('first-party', 'First-party data', PRIVACY, ['First-party data', 'First party data', '1st party data', 'First-Party-Daten', 'First-Party-Data', 'Zero-party data', 'Zero-Party-Daten'], 'First-Party-Daten'),
    e('cookieless', 'Cookieless tracking', PRIVACY, ['Third-party cookies', 'Third-Party-Cookies', 'Drittanbieter-Cookies', 'Cookieless', 'Cookie-less'], 'Cookieless Tracking'),

    // ---- Business & soft skills --------------------------------------------
    e('stakeholder', 'Stakeholder management', BUSINESS, ['Stakeholder management', 'Stakeholder-Management', 'Stakeholders', 'Stakeholder'], 'Stakeholder-Management'),
    e('agile', 'Agile / Scrum', BUSINESS, ['Scrum', 'Kanban', 'Agile', 'Agil', 'Sprints', 'Sprint'], 'Agile Methoden (Scrum)'),
    e('project-mgmt', 'Project management', BUSINESS, ['Project management', 'Program management', 'Projektmanagement', 'Projektleitung', 'Projektsteuerung', 'Project manager', 'Projektabwicklung', 'Projektkoordination', 'Project coordination'], 'Projektmanagement'),
    e('communication', 'Communication skills', BUSINESS, ['Communication skills', 'Communication', 'Kommunikationsstärke', 'Kommunikationsfähigkeit', 'Kommunikation', 'Kommunikativ'], 'Kommunikationsstärke'),
    e('teamwork', 'Teamwork / collaboration', BUSINESS, ['Cross-functional', 'Team player', 'Teamwork', 'Teamfähigkeit', 'Teamplayer', 'Teamgeist', 'Zusammenarbeit', 'Collaboration', 'Bereichsübergreifend', 'Interdisziplinär'], 'Teamfähigkeit'),
    e('consulting', 'Consulting / client advisory', BUSINESS, ['Client advisory', 'Consultancy', 'Consulting', 'Consultant', 'Kundenberatung', 'Beratung', 'Berater'], 'Beratung'),
    e('presentation', 'Presentation / storytelling', BUSINESS, ['Data storytelling', 'Storytelling', 'Presentations', 'Presentation', 'Präsentationen', 'Präsentation', 'Präsentieren'], 'Präsentation'),
    e('analytical', 'Analytical thinking', BUSINESS, ['Analytisches Denken', 'Problem solving', 'Problem-solving', 'Problemlösungskompetenz', 'Problemlösung', 'Analytical', 'Analytische', 'Analytisch'], 'Analytisches Denken'),
    e('self-driven', 'Self-driven / ownership', BUSINESS, ['Self-starter', 'Eigenverantwortung', 'Eigenverantwortlich', 'Eigeninitiative', 'Selbstständig', 'Selbständig', 'Proactive', 'Proaktiv', 'Ownership'], 'Eigenverantwortung'),
    e('training', 'Training / workshops', BUSINESS, ['Enablement', 'Workshops', 'Workshop', 'Schulungen', 'Schulung', 'Training'], 'Schulungen'),

    // ---- Languages & education ---------------------------------------------
    e('english', 'English', LANG, ['Business English', 'Englischkenntnisse', 'Englisch', 'English'], 'Englisch'),
    e('german', 'German', LANG, ['Verhandlungssicheres Deutsch', 'Verhandlungssicher Deutsch', 'Fließend Deutsch', 'Deutschkenntnisse', 'German language', 'Deutsch', 'German'], 'Deutsch'),
    e('vocational', 'Vocational qualification', LANG, ['Berufsausbildung', 'Abgeschlossene Ausbildung', 'Abgeschlossene Berufsausbildung', 'Ausbildung zum', 'Ausbildung zur', 'Apprenticeship', 'Vocational training', 'Fachwirt', 'Fachwirtin', 'Bankkaufmann', 'Bankkauffrau', 'Bankfachwirt', 'Kaufmann', 'Kauffrau', 'Bürokaufmann', 'Bürokauffrau', 'Industriekaufmann', 'Industriekauffrau', 'Fachinformatiker', 'Fachinformatikerin'], 'Berufsausbildung'),
    e('foreign-languages', 'Additional languages', LANG, ['Fremdsprachen', 'Fremdsprachenkenntnisse', 'Foreign languages', 'Multilingual', 'Mehrsprachig', '~Russisch', '~Französisch', '~Spanisch', '~Italienisch', '~Türkisch', '~Polnisch', '~Arabisch', '~Portugiesisch', '~Niederländisch', '~Chinesisch', 'French', 'Spanish', 'Italian', 'Russian', 'Turkish', 'Polish', 'Arabic', 'Portuguese', 'Dutch', 'Chinese', 'Hindi'], 'Weitere Sprachen'),
    e('degree', 'University degree', LANG, ['Hochschulabschluss', 'Abgeschlossenes Studium', 'University degree', "Bachelor's", "Master's", 'Bachelor', 'Master', 'Studium', 'Diplom', 'Degree'], 'Hochschulabschluss'),

    // ---- Growth & customer lifecycle ---------------------------------------
    e('conversion', 'Conversion', ANALYTICS, ['Conversion', 'Conversions', 'Konversion', 'Konversionen'], 'Conversion'),
    e('retention', 'Retention, referral & churn prevention', MARKETING, ['Churn prevention', 'Referral marketing', 'Referral', 'Weiterempfehlung', 'Weiterempfehlungen', 'Empfehlungsmarketing', 'Customer retention', 'Kundenbindung', 'Kundenrückgewinnung', 'Loyalty program', 'Loyalty programs', 'Treueprogramm', 'Treueprogramme', 'Kundenbindungsprogramm'], 'Kundenbindung und Weiterempfehlung'),
    e('webinars', 'Webinars & online events', MARKETING, ['Webinar', 'Webinare', 'Webinars', 'Webinar hosting', 'Live-Webinare', 'Online events', 'Online-Events'], 'Webinare'),
    e('in-app', 'In-app & trigger messaging', MARKETING, ['In-app messaging', 'In-App-Nachrichten', 'In-app', 'Push notifications', 'Push-Benachrichtigungen', 'Push-Nachrichten', 'SMS marketing', 'Lifecycle emails', 'Trigger campaigns', 'Trigger-Kampagnen', 'Triggered campaigns'], 'In-App-Kommunikation')
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
