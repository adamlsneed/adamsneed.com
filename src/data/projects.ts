export const projects = [
  {
    slug: 'pam',
    label: 'Identity security',
    title: 'Privileged access',
    color: '#ff875d',
    brief:
      'How I connect a request for access to a recorded session, a rotated credential and a trail an auditor can follow.',
    lead: 'A deployment pipeline needs a credential for a few seconds. A human engineer needs access for an hour. Neither needs a permanent password.',
    note: 'Netwrix',
    stat: 'Hero Award',
    unit: 'Q1 FY25 · Enterprise PAM delivery',
    sections: [
      [
        'Start with the request',
        'At Netwrix, I designed privileged access management (PAM) systems for large enterprises. One practical question shaped the architecture: when someone asks for access in their ticketing system, how much work should they have to repeat in the vault?',
        'I connected service requests to approval and provisioning workflows. For human access, the system could grant a limited window and proxy the session. That gave the security team a record without handing out a standing password.',
      ],
      [
        'Treat service accounts differently',
        'A service account can take an application offline when its password changes. I used Python, PowerShell and REST APIs to automate onboarding and rotation, with a way back if a dependent system failed. I connected those controls to deployment pipelines and security monitoring.',
      ],
      [
        'What carried forward',
        'At McDonald’s, I lead the team responsible for PAM engineering and operations.',
      ],
      [
        'Where PAM goes next',
        'A deployment pipeline shouldn’t need a production password waiting for it between releases. I’d rather have the pipeline prove which workload it is, get permission to deploy one service, and lose that permission when the release is over. That’s how I think about privileged access for non-human identities (NHIs): start with the job, not the credential.',
        'AI agents add another question. If I ask an agent to investigate a failed release, I want it to read the logs. That request isn’t permission to roll production back. If a rollback is needed, someone with that authority should approve it, and the record should show who approved it and which identity carried it out.',
        'I’d judge a PAM program by a simple test: when a team retires a pipeline or an agent, can its owner turn off its access and show what it did while it had it?',
      ],
    ],
  },
  {
    slug: 'agents',
    label: 'AI systems',
    title: 'Agents with boundaries',
    color: '#71d7d2',
    brief:
      'A multi-agent workflow where every handoff has a contract and high-risk actions stop for human approval.',
    lead: 'When one agent hands a task to another, what exactly travels with it? I want the next agent to get the work without inheriting the keys.',
    note: 'System design',
    stat: '5+',
    unit: 'Specialized agents with separate roles',
    sections: [
      [
        'Give each agent a job',
        'I built a multi-agent workflow for commercial intelligence. I separated responsibilities, limited the tools each agent could use and kept credentials isolated. A specialist could contribute to a report without gaining authority over the entire workflow.',
      ],
      [
        'Check the handoff',
        'I defined the structure of each response so the next step could validate it. I used webhook events to move work between stages, with retry limits and confidence thresholds for uncertain results. A malformed response should stop the handoff rather than become someone else’s input.',
      ],
      [
        'Keep the decision visible',
        'External material gets checked before it enters the workflow. High-risk actions require a human decision. The record of the handoffs matters just as much as the final report when I need to explain how a result was reached.',
      ],
    ],
  },
  {
    slug: 'ops',
    label: 'Operations',
    title: 'Leading at scale',
    color: '#c49bff',
    brief:
      'How we trained a 30-person team at a managed service provider to support enterprise IT departments.',
    lead: 'I spent seven years in the same role at GCS Technologies, a managed service provider (MSP). Our clients were large companies with IT departments of their own. They brought us in to work alongside their teams when they needed more hands or a specialist’s advice.',
    note: 'GCS Technologies',
    stat: '73 → 86%',
    unit: 'Team utilization after internal training',
    sections: [
      [
        'The Data Center Team',
        'We called our group of senior technicians the Data Center Team. It was where GCS brought together its most skilled people. The client’s IT staff knew their systems; we brought specialist experience from our consulting work. We worked through problems together.',
      ],
      [
        'Make good judgment repeatable',
        'I built training programs and standardized how the team handled escalations. Customer feedback gave us a second way to spot recurring issues alongside the numbers we already tracked.',
      ],
      [
        'See the business result',
        'Utilization rose from 73% to 86%. We exceeded revenue targets for seven consecutive quarters. That experience shapes how I lead security teams today: the people operating a control need the training and authority to make it work.',
      ],
    ],
  },
] as const;
