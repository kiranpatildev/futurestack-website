type Capability = { text: string; hosting: boolean };
export type InstitutionalIcon = 'shield' | 'backup' | 'server' | 'activity' | 'recovery' | 'support'
  | 'identity' | 'credits' | 'archive' | 'learning' | 'work' | 'connected' | 'payment' | 'message';

type MisInstitutionalContent = {
  security: {
    eyebrow: string; heading: string; intro: string; note: string;
    detailsLabel: string;
    panel: {
      closeLabel: string; previousLabel: string; nextLabel: string; contactLabel: string;
      scopeNote: string; hostingHeading: string; hostingDescription: string;
    };
    cards: { index: string; icon: InstitutionalIcon; title: string; description: string; capabilities: Capability[] }[];
  };
  ecosystem: {
    eyebrow: string; heading: string; intro: string; note: string; itemsLabel: string;
    groups: { label: string; icon: InstitutionalIcon; items: { name: string; expansion?: string; icon: InstitutionalIcon }[] }[];
  };
  operations: {
    eyebrow: string; heading: string; intro: string; targetsLabel: string;
    metrics: { value: string; caption: string; icon: InstitutionalIcon }[];
    columns: [string, string, string];
    rows: { priority: 'Critical' | 'High' | 'Normal'; responses: { type: string; within: string }[] }[];
    note: string;
    cta: { heading: string; text: string; primaryLabel: string; secondaryLabel: string };
  };
};

export const misInstitutional: MisInstitutionalContent = {
  "security": {
    "eyebrow": "Security & reliability",
    "heading": "Security, reliability and data protection for institutions.",
    "intro": "FutureStack is built to support the security, infrastructure and operational requirements of higher education institutions.",
    "note": "Capabilities are configured to each institution's requirements and deployment model.",
    "detailsLabel": "What's included",
    "cards": [
      {
        "index": "01",
        "icon": "shield",
        "title": "Security and access governance",
        "description": "Protecting institutional information through controlled access, secure authentication and accountable user activity.",
        "capabilities": [
          {
            "text": "Role-based access control (RBAC)",
            "hosting": false
          },
          {
            "text": "Granular user permissions",
            "hosting": false
          },
          {
            "text": "Secure authentication and password management",
            "hosting": false
          },
          {
            "text": "OTP-based verification for sensitive operations",
            "hosting": false
          },
          {
            "text": "Login activity monitoring",
            "hosting": false
          },
          {
            "text": "IP address and timestamp tracking",
            "hosting": false
          },
          {
            "text": "Administrative audit trails",
            "hosting": false
          },
          {
            "text": "Access controls to help prevent unauthorized access",
            "hosting": false
          },
          {
            "text": "Security patching and vulnerability management",
            "hosting": false
          },
          {
            "text": "Controlled access to sensitive academic and examination records",
            "hosting": false
          }
        ]
      },
      {
        "index": "02",
        "icon": "backup",
        "title": "Data protection and backup management",
        "description": "Protecting valuable institutional records through structured backup, retention and recovery practices.",
        "capabilities": [
          {
            "text": "Encrypted data transmission",
            "hosting": false
          },
          {
            "text": "Encrypted backup storage",
            "hosting": false
          },
          {
            "text": "Automated database and document backups",
            "hosting": false
          },
          {
            "text": "Separate backup storage from production infrastructure",
            "hosting": false
          },
          {
            "text": "Configurable backup retention",
            "hosting": false
          },
          {
            "text": "Backup completion monitoring",
            "hosting": false
          },
          {
            "text": "Backup failure alerts",
            "hosting": false
          },
          {
            "text": "Backup integrity verification",
            "hosting": false
          },
          {
            "text": "Documented restoration procedures",
            "hosting": false
          },
          {
            "text": "Historical data preservation",
            "hosting": false
          }
        ]
      },
      {
        "index": "03",
        "icon": "server",
        "title": "Managed cloud infrastructure",
        "description": "A dependable infrastructure foundation designed to support institutional workloads and evolving requirements.",
        "capabilities": [
          {
            "text": "Managed server administration",
            "hosting": false
          },
          {
            "text": "Database administration",
            "hosting": false
          },
          {
            "text": "India-based hosting options",
            "hosting": true
          },
          {
            "text": "Dedicated or reserved computing resources, where provisioned",
            "hosting": true
          },
          {
            "text": "Firewall configuration and management",
            "hosting": false
          },
          {
            "text": "Web Application Firewall (WAF)",
            "hosting": true
          },
          {
            "text": "DDoS mitigation through supported infrastructure providers",
            "hosting": true
          },
          {
            "text": "SSL/TLS certificate management",
            "hosting": false
          },
          {
            "text": "HTTPS enforcement",
            "hosting": false
          },
          {
            "text": "Server hardening",
            "hosting": false
          },
          {
            "text": "Scalable computing and storage",
            "hosting": false
          }
        ]
      },
      {
        "index": "04",
        "icon": "activity",
        "title": "Performance and availability monitoring",
        "description": "Proactive visibility into application health, infrastructure performance and operational stability.",
        "capabilities": [
          {
            "text": "Application availability monitoring",
            "hosting": false
          },
          {
            "text": "CPU and memory utilization monitoring",
            "hosting": false
          },
          {
            "text": "Storage capacity monitoring",
            "hosting": false
          },
          {
            "text": "Database health monitoring",
            "hosting": false
          },
          {
            "text": "Application response-time monitoring",
            "hosting": false
          },
          {
            "text": "Network and bandwidth monitoring",
            "hosting": false
          },
          {
            "text": "SSL certificate expiry monitoring",
            "hosting": false
          },
          {
            "text": "Backup job monitoring",
            "hosting": false
          },
          {
            "text": "Infrastructure error alerts",
            "hosting": false
          },
          {
            "text": "Database performance optimization",
            "hosting": false
          },
          {
            "text": "Capacity planning and preventive maintenance",
            "hosting": false
          }
        ]
      },
      {
        "index": "05",
        "icon": "recovery",
        "title": "Disaster recovery and business continuity",
        "description": "Structured recovery planning to help institutions maintain continuity during infrastructure and application disruptions.",
        "capabilities": [
          {
            "text": "Documented disaster recovery planning",
            "hosting": false
          },
          {
            "text": "Server failure recovery procedures",
            "hosting": false
          },
          {
            "text": "Database failure recovery",
            "hosting": false
          },
          {
            "text": "Accidental deletion recovery",
            "hosting": false
          },
          {
            "text": "Data corruption recovery",
            "hosting": false
          },
          {
            "text": "Recovery planning for malware and ransomware incidents",
            "hosting": false
          },
          {
            "text": "Backup restoration testing",
            "hosting": false
          },
          {
            "text": "Recovery documentation",
            "hosting": false
          },
          {
            "text": "Business continuity coordination",
            "hosting": false
          },
          {
            "text": "Periodic disaster recovery exercises",
            "hosting": false
          }
        ]
      },
      {
        "index": "06",
        "icon": "support",
        "title": "Technical support and maintenance",
        "description": "Ongoing technical assistance and infrastructure management throughout the institutional technology lifecycle.",
        "capabilities": [
          {
            "text": "Technical troubleshooting",
            "hosting": false
          },
          {
            "text": "Server and database administration support",
            "hosting": false
          },
          {
            "text": "Application deployment assistance",
            "hosting": false
          },
          {
            "text": "Critical incident escalation",
            "hosting": false
          },
          {
            "text": "Backup and restoration assistance",
            "hosting": false
          },
          {
            "text": "Security updates",
            "hosting": false
          },
          {
            "text": "Preventive maintenance",
            "hosting": false
          },
          {
            "text": "Performance optimization",
            "hosting": false
          },
          {
            "text": "Technical documentation",
            "hosting": false
          },
          {
            "text": "Operational reporting",
            "hosting": false
          }
        ]
      }
    ],
    "panel": {
      "closeLabel": "Close panel",
      "previousLabel": "Previous",
      "nextLabel": "Next",
      "contactLabel": "Discuss this with our team",
      "scopeNote": "Scope is tailored to each institution.",
      "hostingHeading": "Depends on your hosting setup",
      "hostingDescription": "These depend on the hosting environment chosen for your deployment."
    }
  },
  "ecosystem": {
    "heading": "Built for India's higher education ecosystem.",
    "intro": "Designed to support institutional integrations, academic frameworks and connected digital services.",
    "groups": [
      {
        "label": "Identity and credits",
        "icon": "identity",
        "items": [
          {
            "name": "ABC-ID",
            "expansion": "Academic Bank of Credits",
            "icon": "credits"
          },
          {
            "name": "APAAR-ID",
            "expansion": "Automated Permanent Academic Account Registry",
            "icon": "identity"
          },
          {
            "name": "NAD",
            "expansion": "National Academic Depository",
            "icon": "archive"
          }
        ]
      },
      {
        "label": "Curriculum and learning",
        "icon": "learning",
        "items": [
          {
            "name": "NEP-aligned academic structures",
            "icon": "learning"
          },
          {
            "name": "Credit and curriculum management",
            "icon": "credits"
          },
          {
            "name": "Internship and industry training workflows",
            "icon": "work"
          }
        ]
      },
      {
        "label": "Connected services",
        "icon": "connected",
        "items": [
          {
            "name": "Payment gateway integrations",
            "icon": "payment"
          },
          {
            "name": "SMS and email gateway integrations",
            "icon": "message"
          },
          {
            "name": "Institutional API interoperability",
            "icon": "connected"
          }
        ]
      }
    ],
    "note": "Integrations are scoped per institution.",
    "eyebrow": "Ecosystem & integrations",
    "itemsLabel": "items"
  },
  "operations": {
    "eyebrow": "Operational accountability",
    "heading": "Defined processes, not just uptime.",
    "intro": "Defined support processes, monitoring, backup policies and documented responsibilities.",
    "targetsLabel": "Standard targets",
    "metrics": [
      {
        "value": "24×7",
        "caption": "Critical incident escalation",
        "icon": "support"
      },
      {
        "value": "99.9%",
        "caption": "Monthly availability target",
        "icon": "activity"
      },
      {
        "value": "Daily",
        "caption": "Automated backup target",
        "icon": "backup"
      },
      {
        "value": "Quarterly",
        "caption": "Backup restoration testing target",
        "icon": "recovery"
      }
    ],
    "columns": [
      "Priority",
      "Type",
      "Within"
    ],
    "rows": [
      {
        "priority": "Critical",
        "responses": [
          {
            "type": "Acknowledgement",
            "within": "30 minutes"
          },
          {
            "type": "Technical response",
            "within": "1 hour"
          }
        ]
      },
      {
        "priority": "High",
        "responses": [
          {
            "type": "Response",
            "within": "4 hours"
          }
        ]
      },
      {
        "priority": "Normal",
        "responses": [
          {
            "type": "Response",
            "within": "1 working day"
          }
        ]
      }
    ],
    "note": "Targets are indicative and finalised in each institution's service agreement. Response targets are not resolution guarantees.",
    "cta": {
      "heading": "Looking for an MIS that meets your institution's requirements?",
      "text": "Let's discuss your academic workflows, infrastructure needs, security expectations and integrations.",
      "primaryLabel": "Request an institutional demo",
      "secondaryLabel": "Talk to our team"
    }
  }
};
