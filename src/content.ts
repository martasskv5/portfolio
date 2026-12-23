/*
 * All page copy lives here so the template is easy to edit without touching
 * the markup. Loaded from Martin's GitHub README (martasskv5/martasskv5).
 */

export const profile = {
    name: 'Martin Michalec',
    initials: 'MM',
    meta: {
        title: 'Martin Michalec · Platform engineering & full-stack',
        description:
            'SOČ and platform engineering: automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking, Authentik/AD integration and the web apps on top.',
    },
    links: {
        email: 'mailto:martin@michalec.it',
        github: 'https://github.com/martasskv5',
        site: 'https://michalec.it',
        studenthost: 'https://soc.michalec.it',
    },
};

export const nav = [
    { href: '#about', label: 'About' },
    { href: '#work', label: 'Work' },
    { href: '#stack', label: 'Stack' },
    { href: '#contact', label: 'Contact' },
] as const;

export const hero = {
    kicker: 'SPŠIT // Kysucké Nové Mesto, Slovakia',
    name: 'Martin Michalec',
    subtitle: 'Platform engineering & full-stack development',
    lead: 'I build StudentHost: automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration.',
    primary: 'See the work',
    secondary: 'GitHub',
};

export const about = {
    title: 'From the hypervisor to the interface.',
    before: "I'm a student at ",
    highlight: 'SPŠIT Kysucké Nové Mesto',
    after: ', working on platforms that need to be rebuilt, explained and handed over.',
    second: 'My main project is StudentHost, a self-service hosting platform for student projects. I work across the whole path: Proxmox and Debian containers, Angie and NetBird in front, Authentik and AD for access, and the Angular and ASP.NET Core apps on top.',
    factsTitle: 'Details',
    facts: [
        { term: 'Base', value: 'Kysucké Nové Mesto, Slovakia' },
        { term: 'School', value: 'SPŠIT · information technologies' },
        { term: 'Currently', value: 'StudentHost · SOČ project', strong: true },
        { term: 'GitHub', value: 'github.com/martasskv5' },
    ],
};

export const focus = {
    title: 'Current focus',
    cards: [
        {
            key: 'studenthost',
            meta: 'SOČ & platform engineering',
            title: 'StudentHost',
            text: 'Automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration. A self-service platform for student projects, from the hypervisor to the admin UI.',
            tags: ['Proxmox VE', 'Debian', 'Angie', 'NetBird', 'Authentik', 'ASP.NET Core', 'Angular'],
            highlight: true,
        },
        {
            key: 'lab',
            meta: 'Desktop & lab',
            title: 'CachyOS + Proxmox VE',
            text: 'CachyOS with Hyprland and niri for daily work. A Proxmox VE lab with OPNsense, GitLab CI and Infisical for testing deployments end to end.',
            tags: ['CachyOS', 'Hyprland', 'niri', 'Proxmox VE', 'OPNsense', 'GitLab CI', 'Infisical'],
        },
        {
            key: 'stack',
            meta: 'Application stack',
            title: 'C# to TypeScript',
            text: 'C# / ASP.NET Core (.NET 10), Angular and TypeScript on the application side; PostgreSQL, Python and Docker around it.',
            tags: ['C#', 'ASP.NET Core', '.NET 10', 'Angular', 'TypeScript', 'PostgreSQL', 'Python', 'Docker'],
        },
    ],
};

export const work = {
    title: 'Selected work',
    items: [
        {
            title: 'StudentHost',
            meta: 'SOČ · platform engineering',
            text: 'Automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration behind a self-service platform for student projects.',
            tags: ['Proxmox VE', 'Debian', 'Angie', 'NetBird', 'Authentik', 'ASP.NET Core', 'Angular'],
        },
        {
            title: 'README dither generator',
            meta: 'GitHub · tooling',
            text: 'A TypeScript generator that turns GitHub telemetry and a slanted Bayer field into the README banner and stats card, refreshed by GitHub Actions.',
            tags: ['TypeScript', 'GitHub Actions', 'SVG', 'Bayer dither'],
        },
        {
            title: 'pve99 development lab',
            meta: 'Homelab · infrastructure',
            text: 'A Proxmox development lab for testing deployments end to end: static sites, containers, DNS, TLS, identity and reverse proxies, rebuilt from scripts.',
            tags: ['Proxmox VE', 'OPNsense', 'NetBird', 'Angie'],
        },
    ],
};

export const stack = {
    title: 'Toolkit',
    groups: [
        {
            group: 'Applications',
            items: ['C#', 'ASP.NET Core', '.NET 10', 'Angular', 'TypeScript', 'PostgreSQL'],
        },
        {
            group: 'Platform',
            items: ['Debian', 'Proxmox VE', 'Docker', 'Angie', 'NetBird', 'Authentik', 'Active Directory'],
        },
        {
            group: 'Lab & tooling',
            items: ['CachyOS', 'Hyprland', 'niri', 'OPNsense', 'GitLab CI', 'Infisical'],
        },
        {
            group: 'Also using',
            items: ['Python', 'SQL', 'Bash'],
        },
    ],
};

export const telemetry = {
    title: 'GitHub telemetry',
    label: 'sys.telemetry // martasskv5',
    note: 'A snapshot from the GitHub README, generated by the dither script. See the live numbers on GitHub.',
    cta: 'Open GitHub profile',
    stats: [
        { label: 'Stars owned', value: '5', color: 'ink' },
        { label: 'Commits (1Y)', value: '404', color: 'ink' },
        { label: 'Pull requests (1Y)', value: '9', color: 'orange' },
        { label: 'Issues (1Y)', value: '1', color: 'ink' },
        { label: 'Current streak', value: '1D', color: 'ink', hint: 'Best 9D' },
    ],
};

export const contact = {
    title: 'Have a project, or a stack to untangle?',
    text: 'Send a short note. I usually reply within a couple of days.',
    primary: 'martin@michalec.it',
    secondary: 'michalec.it',
};

export const footer = {
    credit: '© 2026 Martin Michalec',
};
