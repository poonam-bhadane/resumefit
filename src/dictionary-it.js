/*
 * dictionary-it.js: IT skills pack for ResumeFit.
 *
 * Covers software development, cloud and DevOps, infrastructure and security,
 * testing and QA, project and people management, business systems and
 * data / AI topics. English and German spellings.
 *
 * Same format as dictionary.js. Load this file AFTER dictionary.js and BEFORE
 * engine.js. Edit freely: one line is one skill.
 *
 * This pack was written from general knowledge of how IT job posts are worded.
 * Someone who works in the field should read it once and fix anything odd.
 */
(function (root) {
  'use strict';

  var SW = 'Software development';
  var CLOUD = 'Cloud & DevOps';
  var INFRA = 'Infrastructure & security';
  var QA = 'Testing & QA';
  var PM = 'Project & people management';
  var BIZ = 'Business systems';
  var DATA = 'Data & engineering';

  function e(id, label, cat, aliases, de) {
    return { id: id, label: label, de: de || null, cat: cat, aliases: aliases };
  }

  var pack = [
    // ---- Software development -----------------------------------------------
    e('java', 'Java', SW, ['Java', 'Java EE', 'Jakarta EE', 'JVM']),
    e('spring', 'Spring Boot', SW, ['Spring Boot', 'Spring Framework', 'Spring Cloud', 'Spring MVC']),
    e('dotnet', 'C# / .NET', SW, ['C#', 'ASP.NET', '.NET', 'dotnet']),
    e('cpp', 'C++', SW, ['C++', 'Embedded C']),
    e('golang', 'Go (Golang)', SW, ['Golang']),
    e('php', 'PHP', SW, ['PHP', 'Laravel', 'Symfony']),
    e('py-frameworks', 'Django / Flask / FastAPI', SW, ['Django', 'Flask', 'FastAPI']),
    e('js-frameworks', 'React / Angular / Vue', SW, ['=React', 'React.js', 'ReactJS', 'React Native', 'Angular', 'AngularJS', 'Vue.js', 'VueJS', '=Vue', 'Next.js', 'Svelte']),
    e('mobile', 'Mobile development', SW, ['Mobile development', 'Mobile Entwicklung', 'App-Entwicklung', 'Android', 'iOS', 'Flutter', 'Kotlin', '=Swift', 'SwiftUI'], 'Mobile Entwicklung'),
    e('software-dev', 'Software development', SW, ['~Softwareentwicklung', 'Software development', 'Software engineering', 'Softwareentwickler', 'Software developer', 'Software engineer', 'Programming', 'Programmierung', 'Programmierkenntnisse', 'Coding'], 'Softwareentwicklung'),
    e('fullstack', 'Backend / frontend', SW, ['Back-end', 'Front-end', 'Full-stack', 'Web development', 'Webentwicklung', 'Web-Entwicklung'], 'Backend / Frontend'),
    e('oop', 'Object-oriented design', SW, ['Object-oriented', 'Objektorientiert', 'Objektorientierte Programmierung', 'OOP', 'Design patterns', 'Entwurfsmuster', 'Clean code', 'SOLID principles', 'Software architecture', 'Softwarearchitektur'], 'Objektorientierte Programmierung'),
    e('microservices', 'Microservices', SW, ['Microservices', 'Microservice', 'Mikroservices', 'Mikroservice', 'Microservice architecture', 'Microservice-Architektur']),
    e('graphql', 'GraphQL / gRPC', SW, ['GraphQL', 'gRPC']),
    e('code-review', 'Code review', SW, ['Code review', 'Code reviews', 'Code-Review', 'Pull request', 'Pull requests', 'Peer review']),
    e('nosql', 'NoSQL databases', SW, ['MongoDB', 'NoSQL', 'Cassandra', 'CouchDB', 'Neo4j'], 'NoSQL-Datenbanken'),
    e('caching', 'Redis / caching', SW, ['Redis', 'Memcached', 'Caching']),
    e('messaging', 'Kafka / message queues', SW, ['Apache Kafka', 'Kafka', 'RabbitMQ', 'Message queue', 'Message queues', 'ActiveMQ', 'Event-driven', 'Event streaming']),
    e('search-engine', 'Elasticsearch', SW, ['Elasticsearch', 'OpenSearch', 'Kibana', 'Elastic Stack', 'Solr']),
    e('orm', 'ORM / Hibernate', SW, ['Hibernate', 'JPA', 'Entity Framework', 'SQLAlchemy', 'ORM']),

    // ---- Cloud & DevOps -------------------------------------------------------
    e('docker', 'Docker', CLOUD, ['Docker', 'Docker Compose', 'Containerization', 'Containerisierung', 'Containertechnologie']),
    e('kubernetes', 'Kubernetes', CLOUD, ['Kubernetes', 'K8s', 'OpenShift', 'Helm', 'EKS', 'AKS', 'GKE']),
    e('cicd', 'CI/CD', CLOUD, ['CI/CD', 'CI-CD', 'Continuous Integration', 'Continuous Delivery', 'Continuous Deployment', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Azure DevOps', 'CircleCI', 'TeamCity', 'Bamboo', 'Build pipeline', 'Build-Pipeline', 'Deployment pipeline']),
    e('devops', 'DevOps', CLOUD, ['DevOps', 'DevSecOps', 'Site Reliability', 'SRE', 'Platform engineering', 'Plattform-Engineering']),
    e('iac', 'Infrastructure as Code', CLOUD, ['Infrastructure as Code', 'Infrastructure-as-Code', 'IaC', 'Terraform', 'Ansible', 'CloudFormation', 'Pulumi', 'Puppet', 'Packer'], 'Infrastructure as Code'),
    e('monitoring', 'Monitoring / observability', CLOUD, ['Prometheus', 'Grafana', 'Datadog', 'Splunk', 'Nagios', 'Zabbix', 'Observability', 'Application monitoring', 'Infrastructure monitoring', 'Systemmonitoring', 'Log management', 'New Relic'], 'Monitoring'),
    e('linux', 'Linux', CLOUD, ['Linux', 'Ubuntu', 'Debian', 'Red Hat', 'RHEL', 'CentOS', 'Unix', 'Bash', 'Shell scripting', 'Shell-Skripte', 'Shellskripte']),
    e('cloud-arch', 'Cloud architecture', CLOUD, ['Cloud architecture', 'Cloud-Architektur', 'Cloud computing', 'Cloud-Computing', 'Cloud infrastructure', 'Cloud-Infrastruktur', 'Cloud solutions', 'Cloud-Lösungen', 'Cloud-native', 'Cloud migration', 'Cloud-Migration', 'Landing zone'], 'Cloud-Architektur'),
    e('serverless', 'Serverless', CLOUD, ['Serverless', 'Azure Functions', 'Cloud Functions']),

    // ---- Infrastructure & security ----------------------------------------------
    e('windows-server', 'Windows Server / Active Directory', INFRA, ['Windows Server', 'Windows-Server', 'Active Directory', 'Gruppenrichtlinien', 'Group Policy', 'Domain controller', 'Domänencontroller']),
    e('powershell', 'PowerShell', INFRA, ['PowerShell']),
    e('m365', 'Microsoft 365', INFRA, ['Microsoft 365', 'Office 365', 'M365', 'Microsoft Teams', 'Exchange Online', 'Exchange Server', 'SharePoint', 'OneDrive']),
    e('endpoint', 'Endpoint management', INFRA, ['Intune', 'SCCM', 'MECM', 'Jamf', 'Endpoint management', 'Endpoint-Management', 'Client management', 'Client-Management', 'Client-Rollout', 'Software-Rollout', 'Software rollout'], 'Endpoint-Management'),
    e('virtualization', 'Virtualization', INFRA, ['VMware', 'vSphere', 'ESXi', 'Hyper-V', 'Virtualization', 'Virtualisierung', 'Proxmox', 'Citrix'], 'Virtualisierung'),
    e('networking', 'Networking', INFRA, ['TCP/IP', 'VLAN', 'DNS', 'DHCP', 'LAN', 'WAN', 'WLAN', 'Wi-Fi', 'Routing', 'Switching', '~Netzwerktechnik', 'Netzwerkadministration', 'Netzwerkinfrastruktur', 'Network administration', 'Network infrastructure', 'Network engineering', 'OSPF', 'BGP', 'Load balancer', 'Load balancing'], 'Netzwerktechnik'),
    e('cisco', 'Cisco / network vendors', INFRA, ['Cisco', 'CCNA', 'CCNP', 'Juniper', 'Aruba', 'Ubiquiti']),
    e('firewall-vpn', 'Firewalls / VPN', INFRA, ['Firewall', 'Firewalls', 'VPN', 'Fortinet', 'FortiGate', 'Palo Alto', 'Check Point', 'pfSense', 'Proxy server', 'Reverse proxy']),
    e('it-security', 'IT security', INFRA, ['IT security', 'IT-Sicherheit', 'Informationssicherheit', 'Information security', 'Cybersecurity', 'Cyber security', 'Cybersicherheit', 'Penetration testing', 'Pentest', 'Penetrationstest', 'SIEM', 'Vulnerability management', 'Schwachstellenmanagement', 'Security Operations', 'Threat detection', 'Endpoint security', 'Endpoint protection', 'Antivirus', 'Verschlüsselung', 'Encryption', 'OWASP'], 'IT-Sicherheit'),
    e('iam', 'Identity & access management', INFRA, ['Identity and Access Management', 'Identity & Access Management', 'IAM', 'Identity management', 'Zugriffsmanagement', 'Berechtigungskonzept', 'Single Sign-On', 'SSO', 'OAuth', 'SAML', 'OpenID', 'MFA', 'Multi-factor authentication', 'Zwei-Faktor-Authentifizierung', 'LDAP', 'Entra ID', 'Azure AD'], 'Identity & Access Management'),
    e('sec-standards', 'Security standards', INFRA, ['ISO 27001', 'ISO27001', 'ISMS', 'BSI', 'IT-Grundschutz', 'NIS2', 'TISAX', 'SOC 2', 'PCI DSS', 'PCI-DSS', '=DORA', 'KRITIS', 'ISO 22301'], 'Sicherheitsstandards (ISO 27001, BSI)'),
    e('itsm', 'ITIL / IT service management', INFRA, ['ITIL', 'ITSM', 'IT service management', 'IT-Service-Management', 'Service Desk', 'Servicedesk', 'Helpdesk', 'Help desk', 'Ticketsystem', 'Ticket system', 'Ticketing', 'ServiceNow', 'Incident management', 'Incident-Management', 'Problem management', 'Problem-Management'], 'ITIL / IT-Service-Management'),
    e('it-support', 'IT support', INFRA, ['IT support', 'IT-Support', '1st level support', '2nd level support', '3rd level support', 'First-Level-Support', 'Second-Level-Support', 'Third-Level-Support', '1st-Level-Support', '2nd-Level-Support', 'User support', 'Anwenderbetreuung', 'Anwendersupport', 'Benutzersupport', 'Hardware support', 'Hardwaresupport', 'Arbeitsplatzbetreuung', 'PC-Support', 'Remote support', 'Fernwartung'], 'IT-Support'),
    e('backup', 'Backup & recovery', INFRA, ['Backup-Lösungen', 'Backup solutions', 'Backup-Strategie', 'Backup strategy', 'Backup and recovery', 'Disaster recovery', 'Datensicherung', 'Veeam', 'Business continuity', 'Notfallmanagement', 'Notfallplanung'], 'Backup & Wiederherstellung'),

    // ---- Business systems -----------------------------------------------------
    e('sap', 'SAP', BIZ, ['SAP', 'S/4HANA', 'SAP HANA', 'SAP Fiori', 'SAP ABAP', 'ABAP']),
    e('erp', 'ERP systems', BIZ, ['ERP', 'ERP-Systeme', 'ERP-System', 'ERP system', 'Microsoft Dynamics', 'Dynamics 365', 'Navision', 'Oracle ERP', 'Odoo', 'NetSuite'], 'ERP-Systeme'),

    // ---- Testing & QA ---------------------------------------------------------
    e('unit-testing', 'Unit testing', QA, ['Unit testing', 'Unit tests', 'Unit test', 'Unit-Tests', 'Unit-Test', 'JUnit', 'pytest', 'Jest', 'Mockito', 'TDD', 'Test-driven development', 'Testgetriebene Entwicklung', 'Mocha', 'xUnit', 'NUnit'], 'Unit-Tests'),
    e('test-automation', 'Test automation', QA, ['Test automation', 'Testautomatisierung', 'Selenium', 'Cypress', 'Playwright', 'Postman', 'Automated tests', 'Automatisierte Tests', 'End-to-end tests', 'E2E', 'Cucumber', 'Robot Framework', 'Appium', 'TestNG'], 'Testautomatisierung'),
    e('qa', 'Quality assurance', QA, ['Quality assurance', 'Qualitätssicherung', 'QA', 'Test management', 'Testmanagement', 'Testplanung', 'Test planning', 'Test cases', 'Testfälle', 'Testfall', 'ISTQB', 'Regression testing', 'Regressionstests', 'Regressionstest', 'Bug tracking', 'Fehleranalyse', 'Defect tracking', 'Testkonzept', 'Test concept', 'Abnahmetests', 'User acceptance testing', 'UAT'], 'Qualitätssicherung'),
    e('perf-testing', 'Performance testing', QA, ['JMeter', 'Load testing', 'Lasttests', 'Lasttest', 'Performance testing', 'Performancetests', 'Stresstests', 'Gatling'], 'Performance- und Lasttests'),

    // ---- Project & people management ----------------------------------------
    e('pm-certs', 'PM certifications', PM, ['PMP', 'PRINCE2', 'IPMA', 'PMI', 'Scrum Master', 'SAFe', 'PSM', 'CSM', 'PMBOK'], 'PM-Zertifizierung (PMP, PRINCE2)'),
    e('budget', 'Budget management', PM, ['Budget responsibility', 'Budgetverantwortung', 'Budgetplanung', 'Budget planning', 'Budget management', 'Budgetmanagement', 'Cost control', 'Kostenkontrolle', 'Kostenmanagement', 'P&L', 'Profit and loss', 'Budgetierung', 'Budgeting'], 'Budgetverantwortung'),
    e('risk', 'Risk management', PM, ['Risk management', 'Risikomanagement', 'Risk assessment', 'Risikobewertung', 'Risk analysis', 'Risikoanalyse', 'Risikosteuerung'], 'Risikomanagement'),
    e('leadership', 'People leadership', PM, ['Team leadership', 'Teamführung', 'Teamleitung', 'Führungserfahrung', 'Leadership', 'Line management', 'Disziplinarische Führung', 'Fachliche Führung', 'Mitarbeiterführung', 'People management', 'Personalführung', 'Führungsverantwortung', 'Coaching', 'Mentoring', 'Mitarbeitergespräche', 'Team lead', 'Teamlead'], 'Führung'),
    e('requirements', 'Requirements engineering', PM, ['Requirements engineering', 'Requirements analysis', 'Requirements management', 'Anforderungsmanagement', 'Anforderungsanalyse', 'Anforderungserhebung', 'Business analysis', 'Business analyst', 'User stories', 'Use cases', 'Lastenheft', 'Pflichtenheft', 'Fachkonzept'], 'Anforderungsmanagement'),
    e('process-modelling', 'Process modelling & optimisation', PM, ['BPMN', 'Process modeling', 'Process modelling', 'Prozessmodellierung', 'Prozessoptimierung', 'Process optimization', 'Process optimisation', 'Geschäftsprozesse', 'Business process', 'UML', 'Lean management', 'Lean Six Sigma', 'Six Sigma', 'Kaizen', 'Prozessmanagement', 'Process management'], 'Prozessoptimierung'),
    e('product-mgmt', 'Product management', PM, ['Product management', 'Produktmanagement', 'Product roadmap', 'Roadmap', 'Backlog', 'Backlog grooming', 'Product owner'], 'Produktmanagement'),
    e('change-mgmt', 'Change management', PM, ['Change management', 'Change-Management', 'Veränderungsmanagement', 'Changemanagement'], 'Veränderungsmanagement'),
    e('digital-transformation', 'Digital transformation', PM, ['Digital transformation', 'Digitale Transformation', 'Digitalisierung', 'Digitalisierungsprojekte', 'Digitization'], 'Digitale Transformation'),
    e('vendor-mgmt', 'Vendor & contract management', PM, ['Vendor management', 'Lieferantenmanagement', 'Dienstleistersteuerung', 'Supplier management', 'Lieferantensteuerung', 'SLA', 'Service level agreements', 'Vertragsmanagement', 'Contract management'], 'Lieferanten- und Vertragsmanagement'),
    e('pm-tools', 'Project planning', PM, ['MS Project', 'Microsoft Project', 'Primavera', 'Gantt', 'Asana', 'Trello', 'Monday.com', 'Smartsheet', 'Projektplanung', 'Project planning', 'Project plan', 'Projektplan', 'Meilensteine', 'Milestones'], 'Projektplanung'),

    // ---- Data & AI (added to the core data topics) -------------------------------
    e('spark', 'Spark / big data', DATA, ['Apache Spark', 'PySpark', '=Spark', 'Hadoop', 'Big Data', 'Hive'], 'Spark / Big Data'),
    e('ml', 'Machine learning', DATA, ['Machine learning', 'Maschinelles Lernen', 'Deep learning', 'TensorFlow', 'PyTorch', 'scikit-learn', 'Data science', 'Data scientist', 'NLP', 'Natural language processing', 'MLOps', 'Feature engineering', 'Model training', 'Modelltraining'], 'Machine Learning'),
    e('genai', 'AI & LLMs', DATA, ['Künstliche Intelligenz', 'Artificial intelligence', 'Generative AI', 'Generative KI', 'LLM', 'LLMs', 'Large language models', 'Prompt engineering', 'Prompting', 'ChatGPT', 'Copilot', 'AI tools', 'KI-Tools', 'KI-Anwendungen', 'AI', 'KI'], 'KI'),
    e('data-model', 'Data modelling', DATA, ['Data modeling', 'Data modelling', 'Datenmodellierung', 'Star schema', 'Sternschema', 'Kimball', 'Entity relationship', 'ER-Modell', 'ER diagram', 'Normalisierung'], 'Datenmodellierung'),
    e('data-eng', 'Data engineering', DATA, ['Data engineering', 'Data engineer', 'Dateningenieur', 'Data streaming', 'Stream processing', 'Flink', 'Real-time processing', 'Echtzeitverarbeitung', 'Apache Beam', 'NiFi', 'Datenarchitektur', 'Data architecture'], 'Data Engineering')
  ];

  root.ResumeFitDictionary = (root.ResumeFitDictionary || []).concat(pack);
})(typeof globalThis !== 'undefined' ? globalThis : this);
