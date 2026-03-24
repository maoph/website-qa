import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Home as HomeIcon,
    Activity,
    Settings,
    Send,
    Layers,
    ChevronRight,
    Play,
    Database,
    Terminal,
    Code2,
    Cpu,
    Globe,
    Plus,
    Trash2,
    Eye,
    CheckCircle2,
    AlertCircle,
    Mail,
    Box,
    MessageSquare,
    Beaker,
    Star,
    RefreshCw,
    Clock,
    Save,
    ChevronDown,
    ToggleLeft,
    ToggleRight,
    LayoutPanelTop,
    Pencil,
    CreditCard,
    ChevronLeft,
    GraduationCap,
    Users,
    BookOpen,
    Link2,
    Calendar,
    Search,
    Trash,
    Info,
    Folder,
    FileText,
    Square,
    Save as SaveIcon,
    Play as PlayIcon,
    Check,
    X,
    Loader2,
    AlertOctagon
} from 'lucide-react';

const Code = ({ size = 16, className = "" }) => (
    <div className={`p-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 ${className}`}>
        <Code2 size={size} />
    </div>
);

const AvailabilityDisplay = ({ schedule }) => {
    if (!schedule) return null;
    try {
        const data = typeof schedule === 'string' ? JSON.parse(schedule) : schedule;
        return (
            <div className="flex flex-wrap gap-1">
                {Object.entries(data).map(([day, time]) => (
                    <span key={day} className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-500 font-mono">
                        {day}: {time}
                    </span>
                ))}
            </div>
        );
    } catch (e) {
        return <span className="text-[10px] text-zinc-600 font-mono">{String(schedule)}</span>;
    }
};

const StatCard = ({ icon: Icon, label, value, color = "blue" }) => {
    const colors = {
        blue: "text-indigo-400 bg-blue-500/10 border-indigo-500/50",
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        purple: "text-purple-500 bg-purple-500/10 border-purple-500/20",
        amber: "text-amber-500 bg-amber-500/10 border-amber-500/20"
    };

    return (
        <Card className="flex items-center gap-4">
            <div className={`p-3 rounded-xl border ${colors[color]}`}>
                <Icon size={20} />
            </div>
            <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">{label}</p>
                <p className="text-2xl font-bold text-zinc-100">{value}</p>
            </div>
        </Card>
    );
};

// --- Modern Code Editor Component ---

const ModernCodeEditor = ({ value, onChange, placeholder, language = 'javascript', className = "" }) => {
    const preRef = useRef(null);
    const textareaRef = useRef(null);

    const handleScroll = (e) => {
        if (preRef.current) {
            preRef.current.scrollTop = e.target.scrollTop;
            preRef.current.scrollLeft = e.target.scrollLeft;
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const newValue = value.substring(0, start) + "    " + value.substring(end);
            onChange({ target: { value: newValue } });

            // Set cursor position after update
            setTimeout(() => {
                e.target.selectionStart = e.target.selectionEnd = start + 4;
            }, 0);
        }
    };

    const highlightCode = (code) => {
        if (!code) return '';

        const tokens = [
            { name: 'comment', regex: /\/\/.*/ },
            { name: 'string', regex: /(["'])(?:(?=(\\?))\2.)*?\1/ },
            { name: 'keyword', regex: /\b(const|let|var|function|return|if|else|for|while|try|catch|new|throw|async|await|query|mutation|subscription|fragment|on)\b/ },
            { name: 'property', regex: /\b(pm|response|jsonData|test|expect)\b/ },
            { name: 'method', regex: /\b(\w+)(?=\s*\()/ },
            { name: 'number', regex: /\b\d+\b/ },
            { name: 'operator', regex: /[{}()\[\]]/ }
        ];

        const combinedRegex = new RegExp(
            tokens.map(t => `(${t.regex.source})`).join('|'),
            'g'
        );

        let lastIndex = 0;
        let result = '';
        let match;

        const escape = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        while ((match = combinedRegex.exec(code)) !== null) {
            result += escape(code.substring(lastIndex, match.index));

            let matchedToken = null;
            let matchedText = '';
            for (let i = 0; i < tokens.length; i++) {
                if (match[i + 1] !== undefined) {
                    matchedToken = tokens[i];
                    matchedText = match[i + 1];
                    break;
                }
            }

            if (matchedToken) {
                const escapedText = escape(matchedText);
                switch (matchedToken.name) {
                    case 'comment':
                        result += `<span class="text-zinc-600 italic">${escapedText}</span>`;
                        break;
                    case 'string':
                        result += `<span class="text-amber-200/80">${escapedText}</span>`;
                        break;
                    case 'keyword':
                        result += `<span class="text-purple-400">${escapedText}</span>`;
                        break;
                    case 'property':
                        result += `<span class="text-emerald-400 font-bold">${escapedText}</span>`;
                        break;
                    case 'method':
                        if (['if', 'for', 'while', 'catch', 'function'].includes(matchedText)) {
                            result += `<span class="text-purple-400">${escapedText}</span>`;
                        } else {
                            result += `<span class="text-indigo-400 font-medium">${escapedText}</span>`;
                        }
                        break;
                    case 'number':
                        result += `<span class="text-orange-400">${escapedText}</span>`;
                        break;
                    case 'operator':
                        result += `<span class="text-zinc-500">${escapedText}</span>`;
                        break;
                    default:
                        result += escapedText;
                }
            } else {
                result += escape(match[0]);
            }
            lastIndex = combinedRegex.lastIndex;
        }
        result += escape(code.substring(lastIndex));
        return result;
    };

    const lines = value.split('\n');

    return (
        <div className={`relative flex font-mono text-xs overflow-hidden h-full group ${className}`}>
            {/* Line Numbers */}
            <div className="flex-none w-10 bg-zinc-950 text-zinc-700 text-right pr-2 py-4 select-none border-r border-zinc-800 pt-6">
                {lines.map((_, i) => (
                    <div key={i} className="leading-relaxed h-[1.625rem]">{i + 1}</div>
                ))}
            </div>

            {/* Editor Area */}
            <div className="relative flex-1 overflow-hidden bg-transparent">
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={onChange}
                    onScroll={handleScroll}
                    onKeyDown={handleKeyDown}
                    spellCheck="false"
                    className="absolute inset-0 w-full h-full p-6 text-transparent bg-transparent caret-white outline-none resize-none z-10 whitespace-pre scrollbar-hide leading-relaxed"
                    placeholder={placeholder}
                />
                <pre
                    ref={preRef}
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full p-6 m-0 pointer-events-none whitespace-pre overflow-hidden leading-relaxed text-zinc-300"
                    dangerouslySetInnerHTML={{ __html: highlightCode(value) + "\n" }}
                />
            </div>
        </div>
    );
};

// --- Shared Components ---

const Button = ({ children, className = '', variant = 'primary', ...props }) => {
    const variants = {
        primary: 'bg-indigo-500 hover:bg-blue-700 text-zinc-100',
        secondary: 'bg-zinc-800 hover:bg-zinc-800 text-zinc-200',
        ghost: 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100',
        outline: 'border border-zinc-800 hover:bg-zinc-800 text-zinc-200'
    };
    return (
        <button
            className={`px-4 py-2 rounded-md transition-all duration-200 flex items-center gap-2 text-sm font-medium ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

const Card = ({ children, className = '' }) => (
    <div className={`glass rounded-xl p-6 ${className}`}>
        {children}
    </div>
);

const Badge = ({ children, variant = 'success' }) => {
    const variants = {
        success: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        error: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        warning: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-xs border ${variants[variant]}`}>
            {children}
        </span>
    );
};

const VisualStarRating = ({ value, onChange, size = 16, interactive = false }) => {
    const renderStar = (index) => {
        const fillAmount = Math.max(0, Math.min(1, value - index));
        const isHalf = fillAmount > 0 && fillAmount < 1;

        return (
            <div
                key={index}
                className={`relative ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
                onClick={() => {
                    if (!interactive) return;
                    // Simplistic logic: click toggle half/full
                    const newValue = index + (value === index + 0.5 ? 1 : 0.5);
                    onChange(newValue);
                }}
            >
                <Star size={size} className="text-zinc-800" />
                <div
                    className="absolute top-0 left-0 overflow-hidden"
                    style={{ width: `${fillAmount * 100}%` }}
                >
                    <Star size={size} className="text-yellow-500 fill-yellow-500" />
                </div>
            </div>
        );
    };

    return (
        <div className="flex gap-1 items-center">
            {[0, 1, 2, 3, 4].map(renderStar)}
        </div>
    );
};

// --- Homepage Component ---

const HomePage = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-8 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="space-y-6 max-w-2xl">
            <div className="inline-flex items-center px-3 py-1 rounded-full border border-indigo-500/50 bg-blue-500/10 text-indigo-400 text-sm font-medium mb-4">
                <Activity size={14} className="mr-2" /> All-in-one QA Ecosystem
            </div>
            <h1 className="text-6xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-zinc-500 bg-clip-text text-transparent">
                QA Automation Hub
            </h1>
            <p className="text-xl text-zinc-400 text-balance leading-relaxed">
                Centralized hub for performance testing, API monitoring, and automated quality assurance.
                Streamline your workflow with real-time analytics and seamless integration.
            </p>
            <div className="flex items-center justify-center gap-4 pt-4">
                <Button className="h-12 px-8 text-lg">
                    Get Started <ChevronRight size={20} />
                </Button>
                <Button variant="secondary" className="h-12 px-8 text-lg">
                    Documentation
                </Button>
            </div>
        </div>

        <div className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden glass border-zinc-800 shadow-2xl group">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-8 w-full px-12 opacity-50">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-32 rounded-lg bg-zinc-800 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="p-12 rounded-full bg-indigo-500/20 blur-3xl" />
                    <Code2 size={120} className="text-indigo-400/40 relative z-10 group-hover:scale-110 transition-transform duration-500" />
                </div>
            </div>
            <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-background to-transparent" />
        </div>
    </div>
);

// --- Shared Helpers ---

const getDbHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    Object.entries(import.meta.env).forEach(([key, value]) => {
        if (key.startsWith('VITE_DB_') && key !== 'VITE_DB_API_URL') {
            let headerKey = key.replace('VITE_DB_', '').replace(/_/g, '-');

            // Specific mappings requested by the user
            if (headerKey === 'PROJECT-ID') headerKey = 'X-Project-Id';
            if (headerKey === 'API-KEY') headerKey = 'Authorization';

            headers[headerKey] = value;
        }
    });
    return headers;
};

// --- Stripe Page Component ---

const StripePage = () => {
    const [activeTab, setActiveTab] = useState('customers');
    const [pageSize, setPageSize] = useState(5);
    const [customerIdFilter, setCustomerIdFilter] = useState('');
    const [productIdFilter, setProductIdFilter] = useState(''); // New filter for products
    const [data, setData] = useState([]);
    const [pageInfo, setPageInfo] = useState({ hasNextPage: false, endCursor: null });
    const [isLoading, setIsLoading] = useState(false);
    const [history, setHistory] = useState([]); // To track previous cursors

    const dbApiUrl = import.meta.env.VITE_DB_API_URL;

    const loadData = async (cursor = null, isNext = true) => {
        if (!dbApiUrl) return;
        setIsLoading(true);
        try {
            let query;
            if (activeTab === 'customers') {
                query = `
                query GetStripeCustomers($first: Int, $after: String, $customerId: String) {
                    stripe_customers(first: $first, after: $after, customerId: $customerId) {
                        edges {
                            node {
                                id
                                name
                                email
                                phone
                                description
                                createdAt
                            }
                            cursor
                        }
                        pageInfo {
                            hasPreviousPage
                            hasNextPage
                            startCursor
                            endCursor
                        }
                    }
                }
                `;
            } else if (activeTab === 'payments') {
                query = `
                query GetStripePayments($first: Int, $after: String, $customerId: String) {
                    stripe_paymentIntents(first: $first, after: $after, customerId: $customerId) {
                        edges {
                            node {
                                id
                                customerId
                                paymentMethodId
                                currency
                                amount
                                status
                                metadata
                                object
                                clientSecret
                                createdAt
                            }
                            cursor
                        }
                        pageInfo {
                            hasPreviousPage
                            hasNextPage
                            startCursor
                            endCursor
                        }
                    }
                }
                `;
            } else if (activeTab === 'products') {
                query = `
                query GetStripePrices($first: Int, $after: String, $productId: String) {
                    stripe_prices(first: $first, after: $after, productId: $productId) {
                        edges {
                            node {
                                id
                                productId
                                active
                                currency
                                unitAmount
                                object
                                metadata
                                createdAt
                                recurring {
                                    interval
                                    intervalCount
                                }
                            }
                            cursor
                        }
                        pageInfo {
                            hasPreviousPage
                            hasNextPage
                            startCursor
                            endCursor
                        }
                    }
                }
                `;
            } else if (activeTab === 'invoices') {
                query = `
                query GetStripeInvoices($first: Int, $after: String, $customerId: String, $status: String) {
                    stripe_invoices(first: $first, after: $after, customerId: $customerId, status: $status) {
                        edges {
                            node {
                                id
                                customerId
                                subscriptionId
                                currency
                                amountPaid
                                amountDue
                                status
                                object
                                metadata
                                hostedInvoiceUrl
                                invoicePdf
                                createdAt
                                lineItems {
                                    data {
                                        id
                                        description
                                        currency
                                        amount
                                        quantity
                                    }
                                }
                            }
                            cursor
                        }
                        pageInfo {
                            hasPreviousPage
                            hasNextPage
                            startCursor
                            endCursor
                        }
                    }
                }
                `;
            } else if (activeTab === 'subscriptions') {
                query = `
                query GetStripeSubscriptions($first: Int, $after: String, $customerId: String) {
                    stripe_subscriptions(first: $first, after: $after, customerId: $customerId) {
                        edges {
                            node {
                                id
                                customerId
                                status
                                currentPeriodStart
                                currentPeriodEnd
                                createdAt
                                cancelAtPeriodEnd
                                metadata
                                trialStart
                                trialEnd
                                latestInvoice
                                defaultPaymentMethod
                                object
                                items {
                                    data {
                                        id
                                        priceId
                                        quantity
                                    }
                                }
                            }
                            cursor
                        }
                        pageInfo {
                            hasPreviousPage
                            hasNextPage
                            startCursor
                            endCursor
                        }
                    }
                }
                `;
            }

            const variables = {
                first: pageSize,
                after: cursor
            };

            if (activeTab === 'products' && productIdFilter.trim()) {
                variables.productId = productIdFilter.trim();
            } else if (customerIdFilter.trim()) {
                variables.customerId = customerIdFilter.trim();
            }

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({
                    query,
                    variables
                })
            });

            if (res.ok) {
                const result = await res.json();
                let key;
                if (activeTab === 'customers') key = 'stripe_customers';
                else if (activeTab === 'payments') key = 'stripe_paymentIntents';
                else if (activeTab === 'products') key = 'stripe_prices';
                else if (activeTab === 'invoices') key = 'stripe_invoices';
                else if (activeTab === 'subscriptions') key = 'stripe_subscriptions';

                const connection = result?.data?.[key];

                if (connection) {
                    setData(connection.edges.map(e => e.node));
                    setPageInfo(connection.pageInfo);

                    if (isNext && cursor) {
                        setHistory([...history, cursor]);
                    } else if (!isNext) {
                        setHistory(history.slice(0, -1));
                    }
                }
            }
        } catch (e) {
            console.error("Failed to load Stripe data", e);
        } finally {
            setIsLoading(false);
        }
    };

    React.useEffect(() => {
        setData([]);
        setHistory([]);
        loadData(null);
    }, [activeTab, pageSize, customerIdFilter, productIdFilter]);

    const handleNext = () => {
        if (pageInfo.hasNextPage && pageInfo.endCursor) {
            loadData(pageInfo.endCursor, true);
        }
    };

    const handlePrevious = () => {
        if (history.length > 0) {
            const prevCursor = history.length > 1 ? history[history.length - 2] : null;
            loadData(prevCursor, false);
        }
    };

    const renderTable = () => {
        if (isLoading && data.length === 0) {
            return (
                <div className="h-64 flex items-center justify-center">
                    <Activity className="animate-spin text-indigo-400" size={32} />
                </div>
            );
        }

        let columns;
        if (activeTab === 'customers') {
            columns = ['ID', 'Name', 'Email', 'Phone', 'Description', 'Created At'];
        } else if (activeTab === 'payments') {
            columns = ['ID', 'Customer', 'PM ID', 'Currency', 'Amount', 'Status', 'Object', 'Created At'];
        } else if (activeTab === 'invoices') {
            columns = ['ID', 'Customer', 'Subscription', 'Currency', 'Paid', 'Due', 'Status', 'Invoice'];
        } else if (activeTab === 'subscriptions') {
            columns = ['ID', 'Customer', 'Status', 'Period Start', 'Period End', 'Trial Start', 'Trial End', 'Latest Invoice', 'PM'];
        } else {
            columns = ['ID', 'Product ID', 'Active', 'Currency', 'Amount', 'Object', 'Created At', 'Recurring'];
        }

        return (
            <div className="glass rounded-xl overflow-hidden flex-1 flex flex-col min-h-0">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-zinc-900 backdrop-blur-md z-10 border-b border-zinc-800 uppercase font-bold text-zinc-500 tracking-widest text-xs">
                            <tr className="text-left">
                                {columns.map(col => (
                                    <th key={col} className="px-6 py-4">{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono text-sm text-zinc-400">
                            {data.map((item, idx) => (
                                <tr key={item.id + idx} className="border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors">
                                    {activeTab === 'customers' && (
                                        <>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                            <td className="px-6 py-4 text-zinc-200 font-medium">{item.name}</td>
                                            <td className="px-6 py-4 text-zinc-400">{item.email}</td>
                                            <td className="px-6 py-4 text-zinc-400">{item.phone}</td>
                                            <td className="px-6 py-4 text-zinc-400 truncate max-w-[200px]">{item.description}</td>
                                            <td className="px-6 py-4 text-zinc-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                                        </>
                                    )}
                                    {activeTab === 'payments' && (
                                        <>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.customerId}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.paymentMethodId}</td>
                                            <td className="px-6 py-4 text-zinc-400 text-center uppercase">{item.currency}</td>
                                            <td className="px-6 py-4 text-zinc-200 font-bold">{item.amount}</td>
                                            <td className="px-6 py-4">
                                                <Badge variant={item.status === 'succeeded' ? 'success' : item.status === 'processing' ? 'warning' : 'error'}>
                                                    {item.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-500">{item.object}</td>
                                            <td className="px-6 py-4 text-zinc-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                                        </>
                                    )}
                                    {activeTab === 'products' && (
                                        <>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.productId}</td>
                                            <td className="px-6 py-4 text-center">
                                                <Badge variant={item.active ? 'success' : 'error'}>
                                                    {item.active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-400 text-center uppercase">{item.currency}</td>
                                            <td className="px-6 py-4 text-zinc-200 font-bold">{(item.unitAmount / 100).toFixed(2)}</td>
                                            <td className="px-6 py-4 text-zinc-500">{item.object}</td>
                                            <td className="px-6 py-4 text-zinc-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-zinc-400">
                                                {item.recurring ? (
                                                    <span className="text-xs uppercase font-bold text-indigo-400/80">
                                                        {item.recurring.intervalCount > 1 ? `${item.recurring.intervalCount} ${item.recurring.interval}s` : `Every ${item.recurring.interval}`}
                                                    </span>
                                                ) : (
                                                    <span className="text-zinc-600 italic">One-time</span>
                                                )}
                                            </td>
                                        </>
                                    )}
                                    {activeTab === 'invoices' && (
                                        <>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.customerId}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.subscriptionId}</td>
                                            <td className="px-6 py-4 text-zinc-400 text-center uppercase">{item.currency}</td>
                                            <td className="px-6 py-4 text-zinc-200 font-bold">{(item.amountPaid / 100).toFixed(2)}</td>
                                            <td className="px-6 py-4 text-zinc-200 font-bold">{(item.amountDue / 100).toFixed(2)}</td>
                                            <td className="px-6 py-4">
                                                <Badge variant={item.status === 'paid' ? 'success' : item.status === 'open' ? 'warning' : 'error'}>
                                                    {item.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                {item.hostedInvoiceUrl ? (
                                                    <a
                                                        href={item.hostedInvoiceUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-400 hover:text-blue-300 flex items-center gap-1 group/link"
                                                    >
                                                        <Link2 size={12} className="group-hover/link:translate-x-0.5 transition-transform" />
                                                        <span>Link</span>
                                                    </a>
                                                ) : '--'}
                                            </td>
                                        </>
                                    )}
                                    {activeTab === 'subscriptions' && (
                                        <>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs">{item.customerId}</td>
                                            <td className="px-6 py-4 text-center">
                                                <Badge variant={item.status === 'active' ? 'success' : item.status === 'trialing' ? 'warning' : 'error'}>
                                                    {item.status}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-500">{new Date(item.currentPeriodStart * 1000).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-zinc-500">{new Date(item.currentPeriodEnd * 1000).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-zinc-500">{item.trialStart ? new Date(item.trialStart * 1000).toLocaleDateString() : '--'}</td>
                                            <td className="px-6 py-4 text-zinc-500">{item.trialEnd ? new Date(item.trialEnd * 1000).toLocaleDateString() : '--'}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs truncate max-w-[150px]">{item.latestInvoice}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs truncate max-w-[150px]">{item.defaultPaymentMethod || '--'}</td>
                                        </>
                                    )}
                                </tr>
                            ))}
                            {data.length === 0 && !isLoading && (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-12 text-center text-zinc-600 italic">
                                        No data found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-zinc-500">Rows:</span>
                            <select
                                value={pageSize}
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 outline-none focus:border-indigo-500/50 transition-colors"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrevious}
                            disabled={history.length === 0 || isLoading}
                            className="p-2 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={!pageInfo.hasNextPage || isLoading}
                            className="p-2 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] gap-6 animate-in fade-in duration-500">
            <div className="space-y-6">
                <div className="space-y-1">
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-100">Stripe Integration</h2>
                    <p className="text-zinc-500 text-sm">Manage customers and payment intents through the unified API.</p>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800 w-fit">
                        {['customers', 'payments', 'products', 'invoices', 'subscriptions'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${activeTab === tab ? 'bg-indigo-500 text-zinc-100 shadow-lg shadow-blue-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                {tab === 'products' ? 'Products and Prices' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                <Activity size={12} className="text-zinc-500" />
                            </div>
                            <input
                                type="text"
                                placeholder={activeTab === 'products' ? "Filter by Product ID..." : "Filter by Customer ID..."}
                                value={activeTab === 'products' ? productIdFilter : customerIdFilter}
                                onChange={(e) => activeTab === 'products' ? setProductIdFilter(e.target.value) : setCustomerIdFilter(e.target.value)}
                                className="bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs text-zinc-300 focus:border-indigo-500/50 outline-none w-64 transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 relative">
                {isLoading && data.length > 0 && (
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-[1px] z-20 flex items-center justify-center rounded-xl">
                        <Activity className="animate-spin text-indigo-400" size={32} />
                    </div>
                )}
                {renderTable()}
            </div>
        </div>
    );
};

// --- SendGrid Page Component ---

const SendGridPage = () => {
    const [formData, setFormData] = useState({ to: '', subject: '', content: '', userName: '', buttonName: '' });
    const [sendMode, setSendMode] = useState('without'); // 'with' or 'without'
    const [selectedTemplate, setSelectedTemplate] = useState('d-f308c17e1ebb41848891aa5d77af3717');
    const [isSending, setIsSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState(null);

    const dbApiUrl = import.meta.env.VITE_DB_API_URL;

    const templates = [
        { id: 'd-f308c17e1ebb41848891aa5d77af3717', label: 'Option 1' },
        { id: 'd-e8c55ae0d1c146ceba2d82dc044ff7c9', label: 'Option 2' }
    ];

    const validateEmail = (email) => {
        return String(email)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setError(null);

        // Common validation
        if (!formData.to || !validateEmail(formData.to)) {
            setError("Please enter a valid email address.");
            return;
        }

        // Mode specific validation
        if (sendMode === 'without') {
            if (!formData.subject.trim() || !formData.content.trim()) {
                setError("Subject and Content are mandatory for custom emails.");
                return;
            }
        } else {
            if (!selectedTemplate) {
                setError("Please select a template.");
                return;
            }
            if (!formData.userName || formData.userName.trim().length < 4 || !formData.buttonName || formData.buttonName.trim().length < 4) {
                setError("User Name and Button Name are mandatory and must be at least 4 characters long.");
                return;
            }
        }

        setIsSending(true);

        const mutation = sendMode === 'without'
            ? `
            mutation sendgrid_sendEmail {
              sendgrid_sendEmail (
                email: {
                  from: {
                    email: "mauricio.pinzon@archie.com", 
                    name: "Mauricio"
                  }, 
                  to: {
                    email: ${JSON.stringify(formData.to)}, 
                    name: "Mauricio"
                  },
                  subject: ${JSON.stringify(formData.subject)}, 
                  content: {
                    type: "text/html", 
                    value: ${JSON.stringify(formData.content)}
                  }
                }
              ) {
                messageId
                success
              }
            }
            `
            : `
            mutation sendgrid_sendTemplate {
              sendgrid_sendTemplate (
                email: {
                  from: {
                    email: "mauricio.pinzon@archie.com", 
                    name: "Mauricio"
                  },
                  to: {
                    email: ${JSON.stringify(formData.to)}, 
                    name: "Mauricio"
                  },
                  substitutions: {
                    user_name: ${JSON.stringify(formData.userName)},
                    button_name: ${JSON.stringify(formData.buttonName)}
                  },
                  templateId: ${JSON.stringify(selectedTemplate)}
                }
              ) {
                messageId
                success
              }
            }
            `;

        const key = sendMode === 'without' ? 'sendgrid_sendEmail' : 'sendgrid_sendTemplate';

        try {
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({
                    query: mutation
                })
            });

            if (res.ok) {
                const result = await res.json();
                if (result.data?.[key]?.success) {
                    setSent(true);
                    setFormData({ to: '', subject: '', content: '', userName: '', buttonName: '' });
                    setTimeout(() => setSent(false), 3000);
                } else {
                    setError(result.errors?.[0]?.message || "Failed to send email. Check API logs.");
                }
            } else {
                setError("Network error or API unavailable.");
            }
        } catch (err) {
            setError("An unexpected error occurred.");
            console.error(err);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] gap-6 animate-in fade-in duration-500">
            <div className="space-y-1">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-100">SendGrid Integration</h2>
                <p className="text-zinc-500 text-sm">Send transactional emails instantly using the SendGrid API.</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-2xl glass-darker rounded-2xl p-8 border border-zinc-800 shadow-2xl space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/50">
                                <Mail className="text-indigo-400" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-zinc-100">New Message</h3>
                                <p className="text-zinc-500 text-xs">Fill in the details below to send your email.</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                            {[
                                { id: 'with', label: 'With Template' },
                                { id: 'without', label: 'Without Template' }
                            ].map(mode => (
                                <label key={mode.id} className="flex items-center gap-2 cursor-pointer group px-3 py-1.5 rounded-lg transition-all">
                                    <input
                                        type="radio"
                                        name="sendMode"
                                        checked={sendMode === mode.id}
                                        onChange={() => {
                                            setSendMode(mode.id);
                                            setError(null);
                                        }}
                                        className="hidden"
                                    />
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${sendMode === mode.id ? 'border-indigo-500 bg-blue-500/20' : 'border-zinc-800'}`}>
                                        {sendMode === mode.id && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                                    </div>
                                    <span className={`text-xs font-medium transition-colors ${sendMode === mode.id ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                                        {mode.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSend} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-center gap-2 animate-in fade-in zoom-in-95">
                                <AlertCircle size={14} />
                                {error}
                            </div>
                        )}

                        <div className={`grid grid-cols-1 ${sendMode === 'without' ? 'md:grid-cols-2' : ''} gap-6`}>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">To (Email)</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Globe size={14} className="text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        placeholder="recipient@example.com"
                                        value={formData.to}
                                        onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                                        className={`w-full bg-zinc-950 border ${error && !validateEmail(formData.to) && formData.to ? 'border-rose-500/50' : 'border-zinc-800'} rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all`}
                                    />
                                </div>
                            </div>

                            {sendMode === 'without' ? (
                                <div className="space-y-2 animate-in fade-in slide-in-from-left-2 duration-300">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter subject line..."
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2 animate-in fade-in slide-in-from-right-2 duration-300">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Template</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Layers size={14} className="text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
                                        </div>
                                        <select
                                            value={selectedTemplate}
                                            onChange={(e) => setSelectedTemplate(e.target.value)}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {templates.map(t => (
                                                <option key={t.id} value={t.id} className="bg-zinc-900">{t.label}</option>
                                            ))}
                                        </select>
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <ChevronRight size={14} className="text-zinc-600 rotate-90" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {sendMode !== 'without' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">User Name</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={4}
                                        placeholder="e.g. Jhon Doe"
                                        value={formData.userName}
                                        onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Button Name</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={4}
                                        placeholder="e.g. Archie"
                                        value={formData.buttonName}
                                        onChange={(e) => setFormData({ ...formData, buttonName: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        {sendMode === 'without' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Content</label>
                                <textarea
                                    required
                                    rows={6}
                                    placeholder="Write your message here..."
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-indigo-500/50 outline-none transition-all resize-none"
                                />
                            </div>
                        )}

                        <div className="pt-4 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-zinc-500 italic">
                                <CheckCircle2 size={12} className="text-indigo-400/50" />
                                Sent via secured API gateway
                            </div>
                            <Button
                                type="submit"
                                disabled={isSending}
                                className={`px-8 h-12 rounded-xl text-md transition-all duration-500 ${sent ? 'bg-green-600 hover:bg-green-600' : ''}`}
                            >
                                {isSending ? (
                                    <Activity className="animate-spin" size={20} />
                                ) : sent ? (
                                    <>
                                        <CheckCircle2 size={20} />
                                        Sent Successfully
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Send Email
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

// --- Visual Data Lab Page Component ---

const VisualDataLabPage = () => {
    // Section 1: Generator State
    const [imageId, setImageId] = useState(1);
    const [imageSize, setImageSize] = useState(300);

    const [records, setRecords] = useState([]);
    const [activeTab, setActiveTab] = useState('live');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    const [editingRecord, setEditingRecord] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        quality: 5,
        isPublic: true,
        captureDate: new Date().toISOString().slice(0, 16)
    });

    const dbApiUrl = import.meta.env.VITE_DB_API_URL;

    const loadRecords = async () => {
        if (!dbApiUrl) return;
        setIsLoading(true);
        const query = `
          query visualData {
            visualData {
              items {
                id
                refId
                title
                rating
                publicAccess
                metadata
                url
                captureDate
              }
            }
          }
        `;
        try {
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query })
            });
            const json = await res.json();
            if (json.data?.visualData?.items) {
                setRecords(json.data.visualData.items);
            }
        } catch (err) {
            console.error('Error loading visual data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    React.useEffect(() => {
        loadRecords();
    }, []);

    const imageUrl = `https://picsum.photos/id/${imageId}/${imageSize}/${imageSize}`;

    const handleRandomize = () => {
        const newId = Math.floor(Math.random() * 1079) + 2;
        setImageId(newId);
    };

    const handleReset = () => {
        setImageId(1);
    };

    const handleOpenModal = (record = null) => {
        if (record) {
            setEditingRecord(record);
            setImageId(record.refId); // Ensure preview shows correct image

            // Format date for datetime-local: YYYY-MM-DDTHH:mm
            const dateStr = record.captureDate ? new Date(record.captureDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16);

            setFormData({
                title: record.title,
                quality: record.rating,
                isPublic: record.publicAccess,
                captureDate: dateStr
            });
        } else {
            setEditingRecord(null);
            setFormData({
                title: '',
                quality: 5,
                isPublic: true,
                captureDate: new Date().toISOString().slice(0, 16)
            });
        }
        setShowModal(true);
    };

    const handleSaveRecord = async () => {
        if (!formData.title || !dbApiUrl) return;
        setIsSaving(true);

        try {
            if (editingRecord) {
                const mutation = `
                  mutation updateVisualData($id: String!, $input: VisualDataUpdateInput!) {
                    updateVisualData(id: $id, input: $input) {
                      id
                      title
                    }
                  }
                `;
                const variables = {
                    id: editingRecord.id,
                    input: {
                        title: formData.title,
                        rating: formData.quality,
                        publicAccess: formData.isPublic
                    }
                };
                const res = await fetch(dbApiUrl, {
                    method: 'POST',
                    headers: getDbHeaders(),
                    body: JSON.stringify({ query: mutation, variables })
                });
                const json = await res.json();
                if (res.ok && !json.errors) {
                    await loadRecords();
                    setShowModal(false);
                } else {
                    console.error('Update Mutation error:', json.errors);
                }
            } else {
                const metadata = JSON.stringify({ width: imageSize, height: imageSize, source: 'picsum' });
                const mutation = `
                  mutation createVisualData ($input: VisualDataCreateInput!) {
                    createVisualData(input: $input) {
                      id
                      title
                      refId
                    }
                  }
                `;
                const variables = {
                    input: {
                        refId: imageId,
                        title: formData.title,
                        rating: formData.quality,
                        publicAccess: formData.isPublic,
                        metadata: metadata,
                        url: imageUrl,
                        captureDate: new Date(formData.captureDate).toISOString()
                    }
                };
                const res = await fetch(dbApiUrl, {
                    method: 'POST',
                    headers: getDbHeaders(),
                    body: JSON.stringify({ query: mutation, variables })
                });
                const json = await res.json();
                if (res.ok && !json.errors) {
                    await loadRecords();
                    setShowModal(false);
                } else {
                    console.error('Create Mutation error:', json.errors);
                }
            }
        } catch (err) {
            console.error('Save error:', err);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteRecord = (record) => {
        setRecordToDelete(record);
        setShowDeleteConfirm(true);
    };

    const confirmDeleteRecord = async () => {
        if (!recordToDelete || !dbApiUrl) return;
        setIsSaving(true);

        const mutation = `
          mutation deleteVisualData($id: String!) {
            deleteVisualData(id: $id)
          }
        `;

        try {
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({
                    query: mutation,
                    variables: { id: recordToDelete.id }
                })
            });
            const json = await res.json();
            if (res.ok && !json.errors) {
                await loadRecords();
                setShowDeleteConfirm(false);
                setRecordToDelete(null);
            } else {
                console.error('Delete mutation error:', json.errors);
            }
        } catch (err) {
            console.error('Delete error:', err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-1">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-100 italic">Visual Data Lab</h2>
                <p className="text-zinc-500 text-sm">Dynamic image generator and database storage with different sizes.</p>
            </div>

            <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                {/* Section 1: Generator */}
                <div className="glass-darker p-8 rounded-2xl border border-zinc-800 relative group shrink-0">
                    <div className="flex flex-col items-center gap-8">
                        {/* Image Viewer */}
                        <div className="relative group/img">
                            <div className="absolute -inset-4 bg-blue-500/10 rounded-3xl blur-2xl opacity-0 group-hover/img:opacity-100 transition-all duration-500" />
                            <div className="relative rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950">
                                <img
                                    src={imageUrl}
                                    alt="Visual Lab Resource"
                                    className="object-cover transition-all duration-500 hover:scale-105"
                                    style={{ width: imageSize, height: imageSize }}
                                    key={imageUrl} // Important to show loading state on URL change
                                />
                                <div className="absolute top-4 right-4 bg-zinc-950 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-800 text-xs font-mono text-indigo-400">
                                    ID: {imageId}
                                </div>
                            </div>
                        </div>

                        {/* Toolbar */}
                        <div className="flex flex-wrap items-center justify-center gap-4 bg-zinc-950 p-2 rounded-2xl border border-zinc-800 backdrop-blur-xl">
                            <div className="flex items-center gap-2 px-3 border-r border-zinc-800 mr-2">
                                <LayoutPanelTop size={16} className="text-zinc-500" />
                                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Size</span>
                            </div>

                            <div className="flex gap-2">
                                {[200, 300, 400, 500].map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setImageSize(s)}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${imageSize === s ? 'bg-indigo-500 text-zinc-100 shadow-lg' : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
                                    >
                                        {s}x{s}
                                    </button>
                                ))}
                            </div>

                            <div className="h-4 w-px bg-zinc-800 mx-2" />

                            <div className="flex gap-2">
                                <button
                                    onClick={handleRandomize}
                                    className="p-2 bg-zinc-800 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-all group/btn"
                                    title="Randomize ID"
                                >
                                    <RefreshCw size={18} className="group-active/btn:rotate-180 transition-transform duration-500" />
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="p-2 bg-zinc-800 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-all"
                                    title="Reset to 1"
                                >
                                    <Clock size={18} />
                                </button>
                            </div>

                            <div className="h-4 w-px bg-zinc-800 mx-2" />

                            <button
                                onClick={() => handleOpenModal()}
                                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-zinc-100 px-8 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                            >
                                <Save size={18} />
                                Save
                            </button>
                        </div>
                    </div>
                </div>

                {/* Section 2: Persistence Manager */}
                <div className="flex-1 glass-darker rounded-2xl border border-zinc-800 flex flex-col min-h-0">
                    <div className="flex items-center justify-between px-8 py-4 border-b border-zinc-800">
                        <div className="flex items-center gap-8">
                            {['live', 'json'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`relative py-2 text-sm font-bold tracking-wider transition-all uppercase ${activeTab === tab ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    {tab === 'live' ? 'Live Data (Table)' : 'JSON View'}
                                    {activeTab === tab && <div className="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-500" />}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-400 font-bold font-mono tracking-widest">
                            <Activity size={16} className="text-emerald-500 animate-pulse" />
                            RECORDS: {records.length}
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto">
                        {activeTab === 'live' ? (
                            records.length > 0 ? (
                                <table className="w-full text-sm">
                                    <thead className="sticky top-0 bg-zinc-900 backdrop-blur-md z-10 border-b border-zinc-800 uppercase font-bold text-zinc-500 tracking-widest text-xs">
                                        <tr className="text-left">
                                            <th className="px-6 py-4">ID</th>
                                            <th className="px-6 py-4">Ref ID</th>
                                            <th className="px-6 py-4">Title</th>
                                            <th className="px-6 py-4">Rating</th>
                                            <th className="px-6 py-4">Public</th>
                                            <th className="px-6 py-4">Metadata</th>
                                            <th className="px-6 py-4">URL</th>
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 font-mono text-sm text-zinc-400">
                                        {records.map(record => (
                                            <tr
                                                key={record.id}
                                                onClick={() => setImageId(record.refId)}
                                                className="hover:bg-zinc-800 transition-colors group/row border-b border-zinc-800 cursor-pointer active:bg-indigo-500/5"
                                            >
                                                <td className="px-6 py-4 text-emerald-500 font-bold tracking-widest text-xs">••••••</td>
                                                <td className="px-6 py-4 text-indigo-400 font-bold">{record.refId}</td>
                                                <td className="px-6 py-4 text-zinc-300 font-medium truncate max-w-[120px]" title={record.title}>{record.title}</td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-bold text-yellow-500">{Number(record.rating).toFixed(1)}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${record.publicAccess ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
                                                        {record.publicAccess ? 'Yes' : 'No'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className="text-zinc-500 text-sm truncate max-w-[200px] block font-mono leading-relaxed"
                                                        title={typeof record.metadata === 'object' ? JSON.stringify(record.metadata) : record.metadata}
                                                    >
                                                        {typeof record.metadata === 'object' ? JSON.stringify(record.metadata) : record.metadata}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            window.open(record.url, '_blank');
                                                        }}
                                                        className="text-indigo-400 hover:text-blue-300 flex items-center gap-1.5 group/url transition-colors"
                                                    >
                                                        <Globe size={12} className="group-hover/url:rotate-12 transition-transform" />
                                                        <span className="text-xs border-b border-blue-400/30">Link</span>
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 text-zinc-500 text-xs">
                                                    {new Date(record.captureDate).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenModal(record);
                                                            }}
                                                            className="p-1.5 hover:bg-indigo-500/10 rounded text-zinc-400 hover:text-indigo-400 transition-all"
                                                            title="Edit Record"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteRecord(record);
                                                            }}
                                                            className="p-1.5 hover:bg-rose-600/10 rounded text-zinc-400 hover:text-rose-400 transition-all"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-4 opacity-50">
                                    <Database size={48} strokeWidth={1} />
                                    <p className="text-sm font-medium">No records found. Create one to begin testing persistence.</p>
                                </div>
                            )
                        ) : (
                            <div className="p-8 h-full">
                                <pre className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 h-full overflow-auto text-xs text-indigo-400/80 font-mono leading-relaxed">
                                    {JSON.stringify(records.map(({ id, ...rest }) => rest), null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de Captura de Datos */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-xl" onClick={() => setShowModal(false)} />
                    <div className="relative w-full max-w-2xl glass-darker border border-zinc-800 rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/50 text-indigo-400">
                                    <Save size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">{editingRecord ? 'Update Record' : 'Capture Data'}</h3>
                                    <p className="text-zinc-500 text-xs font-mono">DB Persistence / PicSum Ref: {imageId}</p>
                                </div>
                            </div>
                            <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-zinc-100 transition-all"><Plus size={24} className="rotate-45" /></button>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-8">
                            {/* Left: Preview & Meta */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Preview</label>
                                    <div className="aspect-square w-full rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                                        <img src={imageUrl} alt="Preview" className="w-full h-full object-cover grayscale brightness-50" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Metadata (JSONB)</label>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-indigo-400/60 leading-relaxed">
                                        {"{"}<br />
                                        &nbsp;&nbsp;"width": {imageSize},<br />
                                        &nbsp;&nbsp;"height": {imageSize},<br />
                                        &nbsp;&nbsp;"source": "picsum"<br />
                                        {"}"}
                                    </div>
                                </div>
                            </div>

                            {/* Right: Actual Form */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Title (String)</label>
                                    <input
                                        type="text"
                                        required
                                        autoFocus
                                        placeholder="e.g. Sunset in Malibu"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:border-indigo-500 outline-none transition-all placeholder:text-zinc-700"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Ref ID (BigInt)</label>
                                        <input
                                            type="number"
                                            value={imageId}
                                            disabled
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-500 outline-none cursor-not-allowed"
                                        />
                                    </div>
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Quality Percieved (0.5 - 5.0)</label>
                                        <div className="flex gap-2 p-4 rounded-xl bg-zinc-950 border border-zinc-800 items-center justify-center">
                                            <VisualStarRating
                                                value={formData.quality}
                                                onChange={(v) => setFormData({ ...formData, quality: v })}
                                                size={24}
                                                interactive
                                            />
                                            <span className="ml-4 text-xs font-mono text-zinc-500">{formData.quality.toFixed(1)}/5.0</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Capture Date (Timestamp)</label>
                                    <input
                                        type="datetime-local"
                                        value={formData.captureDate}
                                        onChange={e => setFormData({ ...formData, captureDate: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:border-indigo-500 outline-none transition-all"
                                    />
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-800 border border-zinc-800">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-zinc-100 uppercase tracking-widest text-xs">Public Access</span>
                                        <span className="text-[8px] text-zinc-500 font-mono uppercase">Boolean Type</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, isPublic: !formData.isPublic })}
                                        className={`transition-all ${formData.isPublic ? 'text-indigo-400' : 'text-zinc-700'}`}
                                    >
                                        {formData.isPublic ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-800 rounded-xl text-zinc-400 font-bold tracking-widest uppercase text-xs transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveRecord}
                                disabled={!formData.title || isSaving}
                                className="flex-1 py-4 bg-indigo-500 hover:bg-indigo-400 disabled:bg-zinc-800 disabled:text-zinc-600 rounded-xl text-zinc-100 font-bold tracking-widest uppercase text-xs shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {isSaving ? <Activity className="animate-spin" size={16} /> : <Save size={16} />}
                                {editingRecord ? 'Update' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Borrado */}
            {showDeleteConfirm && recordToDelete && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-md" onClick={() => setShowDeleteConfirm(false)} />
                    <div className="relative w-full max-w-sm glass-darker p-8 border border-zinc-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mb-2">
                                <AlertCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">Delete Record?</h3>
                            <p className="text-zinc-400 text-sm">
                                Are you sure you want to delete <span className="text-zinc-100 font-bold italic">{recordToDelete.title}</span>? This action cannot be undone.
                            </p>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-800 rounded-xl text-zinc-400 font-bold tracking-widest uppercase text-xs transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteRecord}
                                disabled={isSaving}
                                className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 disabled:bg-zinc-800 disabled:text-zinc-600 rounded-xl text-zinc-100 font-bold tracking-widest uppercase text-xs shadow-lg shadow-rose-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {isSaving ? <Activity className="animate-spin" size={16} /> : <Trash2 size={14} />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Twilio Page Component ---

const TwilioPage = () => {
    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] gap-6 animate-in fade-in duration-500">
            <div className="space-y-1">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-100">Twilio Integration</h2>
                <p className="text-zinc-500 text-sm">Manage SMS and communication services through the Twilio API.</p>
            </div>

            <div className="flex-1 flex items-center justify-center p-4">
                <div className="glass-darker rounded-2xl p-12 border border-zinc-800 shadow-2xl flex flex-col items-center gap-6 max-w-md text-center">
                    <div className="w-20 h-20 rounded-2xl bg-rose-600/10 flex items-center justify-center border border-rose-500/20">
                        <MessageSquare className="text-rose-400" size={40} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-zinc-100">Coming Soon</h3>
                        <p className="text-zinc-500 text-sm">Twilio integration features are currently under development. Stay tuned for updates!</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Relational Data Hub Page Component ---

const RelationalDataHubPage = () => {
    const [teachers, setTeachers] = useState([]);
    const [recentTeachers, setRecentTeachers] = useState([]);
    const [students, setStudents] = useState([]);
    const [recentStudents, setRecentStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [enrollments, setEnrollments] = useState([]);

    const [toasts, setToasts] = useState([]);
    const [expandedCourses, setExpandedCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedDetail, setSelectedDetail] = useState(null); // { type: 'course'|'teacher'|'student', data: obj }

    const dbApiUrl = import.meta.env.VITE_DB_API_URL;

    const loadRelationalData = async () => {
        if (!dbApiUrl) return;
        setIsLoading(true);
        try {
            const query = `
            query Get_Relational_Data {
              courses {
                items {
                  id
                  title
                  description
                  price
                  curriculumConfig
                  launchDateTime
                  isActive
                  teacher {
                    id
                    firstName
                    lastName
                    email
                    specialization
                    yearsOfExperience
                    availabilitySchedule
                    isActive
                  }
                  enrollmentsList {
                    id
                    enrollmentDate
                    metadata
                    transactionId
                    student {
                      id
                      firstName
                      lastName
                      email
                      gpa
                      isActive
                      status
                      lastLoginTz
                    }
                  }
                }
              }
              students {
                items {
                  id
                  firstName
                  lastName
                  email
                  gpa
                  lastLoginTz
                  isActive
                  status
                }
              }
              recentStudents: students(last: 3) {
                items {
                  id
                  firstName
                  lastName
                }
              }
              teachers {
                items {
                  id
                  firstName
                  lastName
                  email
                  specialization
                  yearsOfExperience
                  availabilitySchedule
                  isActive
                }
              }
              recentTeachers: teachers(last: 3) {
                items {
                  id
                  firstName
                  lastName
                }
              }
            }
            `;
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query })
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`HTTP ${res.status}: ${errorText.slice(0, 100)}`);
            }

            const result = await res.json();

            if (result.errors) {
                throw new Error(result.errors[0]?.message || "GraphQL Error");
            }

            const data = result.data;

            // Handle Courses
            const coursesContainer = data?.course || data?.courses || data?.coursesList || data?.course_list;
            const courseItems = coursesContainer?.items || (Array.isArray(coursesContainer) ? coursesContainer : null);
            if (courseItems) {
                // Map nested teacher/student for consistency in DetailModal
                const mappedCourses = courseItems.map(c => ({
                    ...c,
                    teacher: c.teacher ? {
                        id: c.teacher.id,
                        first_name: c.teacher.firstName || c.teacher.first_name,
                        last_name: c.teacher.lastName || c.teacher.last_name,
                        email: c.teacher.email,
                        specialization: c.teacher.specialization,
                        years_of_experience: c.teacher.yearsOfExperience || c.teacher.years_of_experience,
                        availability_schedule: typeof c.teacher.availabilitySchedule === 'string' ? c.teacher.availabilitySchedule : JSON.stringify(c.teacher.availabilitySchedule || c.teacher.availability_schedule),
                        is_active: c.teacher.isActive ?? c.teacher.is_active
                    } : null,
                    enrollmentsList: (c.enrollmentsList || []).map(e => ({
                        ...e,
                        student: e.student ? {
                            id: e.student.id,
                            first_name: e.student.firstName || e.student.first_name,
                            last_name: e.student.lastName || e.student.last_name,
                            email: e.student.email,
                            gpa: e.student.gpa,
                            last_login_tz: e.student.lastLoginTz || e.student.last_login_tz,
                            is_active: e.student.isActive ?? e.student.is_active,
                            status: e.student.status
                        } : null
                    }))
                }));
                setCourses(mappedCourses);
            } else {
                console.warn("Relational data fetch returned no courses:", result);
                setCourses([]);
            }

            // Handle Students
            const studentsContainer = data?.student || data?.students || data?.studentsList || data?.student_list;
            const studentItems = studentsContainer?.items || (Array.isArray(studentsContainer) ? studentsContainer : null);
            if (studentItems) {
                const mappedStudents = studentItems.map(s => ({
                    id: s.id,
                    first_name: s.firstName || s.first_name,
                    last_name: s.lastName || s.last_name,
                    email: s.email,
                    gpa: s.gpa,
                    last_login_tz: s.lastLoginTz || s.last_login_tz,
                    is_active: s.isActive ?? s.is_active,
                    status: s.status
                }));
                setStudents(mappedStudents);
            } else {
                console.warn("Relational data fetch returned no students:", result);
                setStudents([]);
            }

            // Handle Recent Students
            const recentStudentsItems = data?.recentStudents?.items;
            if (recentStudentsItems) {
                setRecentStudents(recentStudentsItems.map(s => ({
                    id: s.id,
                    first_name: s.firstName,
                    last_name: s.lastName
                })));
            }

            // Handle Teachers
            const teachersContainer = data?.teacher || data?.teachers || data?.teachersList || data?.teacher_list;
            const teacherItems = teachersContainer?.items || (Array.isArray(teachersContainer) ? teachersContainer : null);
            if (teacherItems) {
                const mappedTeachers = teacherItems.map(t => ({
                    id: t.id,
                    first_name: t.firstName || t.first_name,
                    last_name: t.lastName || t.last_name,
                    email: t.email,
                    specialization: t.specialization,
                    years_of_experience: t.yearsOfExperience || t.years_of_experience,
                    availability_schedule: typeof t.availabilitySchedule === 'string' ? t.availabilitySchedule : JSON.stringify(t.availabilitySchedule || t.availability_schedule),
                    is_active: t.isActive ?? t.is_active
                }));
                setTeachers(mappedTeachers);
            } else {
                console.warn("Relational data fetch returned no teachers:", result);
                setTeachers([]);
            }

            // Handle Recent Teachers
            const recentTeachersItems = data?.recentTeachers?.items;
            if (recentTeachersItems) {
                setRecentTeachers(recentTeachersItems.map(t => ({
                    id: t.id,
                    first_name: t.firstName,
                    last_name: t.lastName
                })));
            }
        } catch (err) {
            console.error("Relational data fetch failed:", err);
            showToast(`Fetch Error: ${err.message}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadRelationalData();
    }, []);

    // Form states
    const [teacherForm, setTeacherForm] = useState({ first_name: '', last_name: '', email: '', specialization: '', years_of_experience: '', availability_schedule: '{}', is_active: true });
    const [studentForm, setStudentForm] = useState({ first_name: '', last_name: '', email: '', gpa: '', last_login_tz: new Date().toISOString().split('T')[0], is_active: true, status: 'MEDIUM' });
    const [courseForm, setCourseForm] = useState({
        title: '',
        description: '',
        price: '',
        launch_date_time: new Date().toISOString().slice(0, 16),
        curriculum_config: JSON.stringify({
            level: "",
            modules: 0,
            hasProject: false
        }, null, 2),
        teacher_id: '',
        is_active: true
    });
    const [enrollmentForm, setEnrollmentForm] = useState({
        student_id: '',
        course_id: '',
        transaction_id: '',
        enrollment_date: new Date().toISOString().split('T')[0],
        metadata: JSON.stringify({
            source: "",
            paymentMethod: "",
            discountApplied: false
        }, null, 2)
    });

    const showToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts([...toasts, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
    };

    const handleAddTeacher = async (e) => {
        e.preventDefault();
        let availability = {};
        try {
            availability = JSON.parse(teacherForm.availability_schedule);
        } catch (e) {
            return showToast("Invalid JSON for Availability!", "error");
        }

        setIsLoading(true);
        try {
            const mutation = `
            mutation CreateTeacher($input: TeachersCreateInput!) {
              createTeachers(input: $input) {
                id
                firstName
              }
            }
            `;

            const variables = {
                input: {
                    firstName: teacherForm.first_name,
                    lastName: teacherForm.last_name,
                    email: teacherForm.email,
                    specialization: teacherForm.specialization,
                    yearsOfExperience: parseInt(teacherForm.years_of_experience) || 0,
                    availabilitySchedule: availability,
                    isActive: teacherForm.is_active
                }
            };

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query: mutation, variables })
            });

            const result = await res.json();
            if (result.errors) throw new Error(result.errors[0]?.message || "Mutation failed");

            showToast(`Teacher ${teacherForm.first_name} added!`);
            setTeacherForm({ first_name: '', last_name: '', email: '', specialization: '', years_of_experience: '', availability_schedule: '{}', is_active: true });
            loadRelationalData(); // Refresh the list
        } catch (err) {
            console.error("Teacher creation failed:", err);
            showToast(`Error: ${err.message}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const mutation = `
            mutation CreateStudent($input: StudentsCreateInput!) {
              createStudents(input: $input) {
                id
                firstName
                lastName
              }
            }
            `;

            const variables = {
                input: {
                    firstName: studentForm.first_name,
                    lastName: studentForm.last_name,
                    email: studentForm.email,
                    gpa: parseFloat(studentForm.gpa) || 0,
                    lastLoginTz: new Date(studentForm.last_login_tz).toISOString(),
                    status: (studentForm.status || 'MEDIUM').toUpperCase(),
                    isActive: studentForm.is_active
                }
            };

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query: mutation, variables })
            });

            const result = await res.json();
            if (result.errors) throw new Error(result.errors[0]?.message || "Mutation failed");

            showToast(`Student ${studentForm.first_name} added!`);
            setStudentForm({ first_name: '', last_name: '', email: '', gpa: '', last_login_tz: new Date().toISOString().split('T')[0], is_active: true, status: 'MEDIUM' });
            loadRelationalData(); // Refresh the list
        } catch (err) {
            console.error("Student creation failed:", err);
            showToast(`Error: ${err.message}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        if (!courseForm.teacher_id) return showToast("Please select a teacher!", "warning");

        let curriculum = {};
        try {
            curriculum = JSON.parse(courseForm.curriculum_config);
        } catch (e) {
            return showToast("Invalid JSON for Curriculum Config!", "error");
        }

        setIsLoading(true);
        try {
            const mutation = `
            mutation CreateCourse($input: CoursesCreateInput!) {
              createCourses(input: $input) {
                id
                title
              }
            }
            `;

            const variables = {
                input: {
                    title: courseForm.title,
                    description: courseForm.description,
                    price: parseFloat(courseForm.price) || 0,
                    teacherId: courseForm.teacher_id,
                    isActive: courseForm.is_active,
                    launchDateTime: new Date(courseForm.launch_date_time).toISOString(),
                    curriculumConfig: curriculum
                }
            };

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query: mutation, variables })
            });

            const result = await res.json();
            if (result.errors) throw new Error(result.errors[0]?.message || "Mutation failed");

            showToast(`Course "${courseForm.title}" created!`);
            setCourseForm({
                title: '',
                description: '',
                price: '',
                launch_date_time: new Date().toISOString().slice(0, 16),
                curriculum_config: JSON.stringify({
                    level: "",
                    modules: 0,
                    hasProject: false
                }, null, 2),
                teacher_id: '',
                is_active: true
            });
            loadRelationalData(); // Refresh the list
        } catch (err) {
            console.error("Course creation failed:", err);
            showToast(`Error: ${err.message}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const generateUUID = () => {
        const uuid = crypto.randomUUID();
        setEnrollmentForm(prev => ({ ...prev, transaction_id: uuid }));
    };

    const handleAddEnrollment = async (e) => {
        e.preventDefault();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!enrollmentForm.student_id || !enrollmentForm.course_id) {
            return showToast("Select both Student and Course!", "warning");
        }

        if (enrollmentForm.transaction_id && !uuidRegex.test(enrollmentForm.transaction_id)) {
            return showToast("Invalid UUID for Transaction ID!", "error");
        }

        try {
            JSON.parse(enrollmentForm.metadata);
        } catch (e) {
            return showToast("Invalid JSON Metadata!", "error");
        }

        setIsLoading(true);
        try {
            const mutation = `
            mutation Create_Enrollment($input: EnrollmentsCreateInput!) {
              createEnrollments(input: $input) {
                id
              }
            }
            `;

            const variables = {
                input: {
                    studentId: enrollmentForm.student_id,
                    courseId: enrollmentForm.course_id,
                    transactionId: enrollmentForm.transaction_id || null,
                    enrollmentDate: enrollmentForm.enrollment_date,
                    metadata: JSON.parse(enrollmentForm.metadata)
                }
            };

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query: mutation, variables })
            });

            const result = await res.json();
            if (result.errors) throw new Error(result.errors[0]?.message || "Mutation failed");

            showToast("Enrollment successful!");
            setEnrollmentForm({
                student_id: '',
                course_id: '',
                enrollment_date: new Date().toISOString().split('T')[0],
                transaction_id: '',
                metadata: JSON.stringify({
                    source: "",
                    paymentMethod: "",
                    discountApplied: false
                }, null, 2)
            });
            loadRelationalData(); // Refresh the list
        } catch (err) {
            console.error("Enrollment failed:", err);
            let userMessage = err.message;
            if (userMessage.includes("already exists") || userMessage.includes("duplicate key")) {
                userMessage = "This student is already enrolled in this course.";
            }
            showToast(`Error: ${userMessage}`, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = (type, id) => {
        if (type === 'course') {
            const hasEnrollments = enrollments.some(e => e.course_id === id);
            if (hasEnrollments) {
                return showToast("Fk Error: Cannot delete course with active enrollments!", "error");
            }
            setCourses(courses.filter(c => c.id !== id));
        } else if (type === 'enrollment') {
            setEnrollments(enrollments.filter(e => e.id !== id));
        } else if (type === 'teacher') {
            if (courses.some(c => c.teacher_id === id)) return showToast("Fk Violation: Teacher is linked to courses!", "error");
            setTeachers(teachers.filter(t => t.id !== id));
            setRecentTeachers(recentTeachers.filter(t => t.id !== id));
        } else if (type === 'student') {
            if (enrollments.some(e => e.student_id === id)) return showToast("Fk Violation: Student is enrolled!", "error");
            setStudents(students.filter(s => s.id !== id));
            setRecentStudents(recentStudents.filter(s => s.id !== id));
        }
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted.`);
    };

    const toggleExpand = (id) => {
        setExpandedCourses(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    // Sub-component for Detail Modal
    const DetailModal = ({ item, onClose }) => {
        if (!item) return null;
        const { type, data } = item;
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300">
                <div className="absolute inset-0 bg-zinc-950 backdrop-blur-sm" onClick={onClose} />
                <div className="relative w-full max-w-lg glass-darker border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {type === 'teacher' && <GraduationCap className="text-indigo-400" />}
                            {type === 'student' && <Users className="text-emerald-500" />}
                            {type === 'course' && <BookOpen className="text-purple-500" />}
                            <h3 className="text-lg font-bold text-zinc-100 uppercase tracking-wider">{type} Details</h3>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors"><Plus size={18} className="rotate-45" /></button>
                    </div>
                    <div className="p-6 overflow-auto max-h-[70vh]">
                        <div className="grid grid-cols-1 gap-4">
                            {Object.entries(data).map(([key, value]) => {
                                if (key === '__typename' || key === 'teacher' || key === 'enrollmentsList' || key === 'student' || key === 'id') return null;
                                return (
                                    <div key={key} className="space-y-1">
                                        <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">{key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1')}</p>
                                        <div className="p-3 bg-zinc-800 rounded-lg border border-zinc-800 text-sm text-zinc-200 font-mono break-all">
                                            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-8 animate-in fade-in duration-500 pb-20">
            {/* Toasts Container */}
            <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-3">
                {toasts.map(toast => (
                    <div key={toast.id} className={`p-4 rounded-xl border flex items-center gap-3 shadow-2xl animate-in slide-in-from-right-4 ${toast.type === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : toast.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'}`}>
                        {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                        <span className="text-sm font-medium">{toast.message}</span>
                    </div>
                ))}
            </div>

            <div className="space-y-1">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-100">Relational Data Hub</h2>
                <p className="text-zinc-500 text-sm">Manage complex relational flows and test database integrity.</p>
            </div>

            {/* Section 1: Data Seeders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <GraduationCap className="text-indigo-400" size={24} />
                        <h3 className="text-lg font-semibold text-zinc-100">Teacher Seeder</h3>
                    </div>
                    <form onSubmit={handleAddTeacher} className="grid grid-cols-2 gap-4">
                        <input placeholder="First Name" value={teacherForm.first_name} onChange={e => setTeacherForm({ ...teacherForm, first_name: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" required />
                        <input placeholder="Last Name" value={teacherForm.last_name} onChange={e => setTeacherForm({ ...teacherForm, last_name: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" required />
                        <input placeholder="Email" type="email" value={teacherForm.email} onChange={e => setTeacherForm({ ...teacherForm, email: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-indigo-500 col-span-2" required />
                        <input placeholder="Specialization" value={teacherForm.specialization} onChange={e => setTeacherForm({ ...teacherForm, specialization: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" required />
                        <input placeholder="Exp. Years" type="number" value={teacherForm.years_of_experience} onChange={e => setTeacherForm({ ...teacherForm, years_of_experience: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" required />
                        <div className="col-span-2 flex items-end gap-4">
                            <div className="flex-1 space-y-1">
                                <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1 flex items-center gap-2">
                                    <Code size={10} /> Availability (JSONB)
                                </label>
                                <textarea placeholder='{"day": "time"}' rows={2} value={teacherForm.availability_schedule} onChange={e => setTeacherForm({ ...teacherForm, availability_schedule: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs font-mono outline-none focus:border-indigo-500 resize-none" />
                            </div>
                            <div className="flex items-center gap-2 pb-3">
                                <span className="text-xs text-zinc-500 uppercase font-bold">Active</span>
                                <button type="button" onClick={() => setTeacherForm({ ...teacherForm, is_active: !teacherForm.is_active })} className={`w-12 h-6 rounded-full p-1 transition-colors ${teacherForm.is_active ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${teacherForm.is_active ? 'translate-x-6' : ''}`} />
                                </button>
                            </div>
                        </div>
                        <Button type="submit" className="col-span-2">Create Teacher <Plus size={14} /></Button>
                    </form>
                    <div className="space-y-2 border-t border-zinc-800 pt-4">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Recent Records</p>
                        {recentTeachers.map(t => (
                            <div key={t.id} className="flex items-center justify-between p-2 bg-zinc-800 rounded-lg border border-zinc-800 group">
                                <span className="text-xs text-zinc-400">{t.first_name} {t.last_name}</span>
                                <button onClick={() => handleDelete('teacher', t.id)} className="text-zinc-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"><Trash size={14} /></button>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <Users className="text-emerald-500" size={24} />
                        <h3 className="text-lg font-semibold text-zinc-100">Student Seeder</h3>
                    </div>
                    <form onSubmit={handleAddStudent} className="grid grid-cols-2 gap-4">
                        <input placeholder="First Name" value={studentForm.first_name} onChange={e => setStudentForm({ ...studentForm, first_name: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-emerald-500" required />
                        <input placeholder="Last Name" value={studentForm.last_name} onChange={e => setStudentForm({ ...studentForm, last_name: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-emerald-500" required />
                        <input placeholder="Email" type="email" value={studentForm.email} onChange={e => setStudentForm({ ...studentForm, email: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-emerald-500 col-span-2" required />
                        <input placeholder="GPA" type="number" step="0.1" value={studentForm.gpa} onChange={e => setStudentForm({ ...studentForm, gpa: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-emerald-500" required />
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-2 flex items-center pointer-events-none">
                                <Calendar size={12} className="text-zinc-600" />
                            </div>
                            <input type="date" value={studentForm.last_login_tz} onChange={e => setStudentForm({ ...studentForm, last_login_tz: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-2 py-2 text-sm outline-none focus:border-emerald-500" required />
                        </div>
                        <div className="flex items-end gap-4 col-span-2">
                            <div className="flex-1 space-y-1">
                                <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1">Status</label>
                                <select value={studentForm.status} onChange={e => setStudentForm({ ...studentForm, status: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm outline-none focus:border-emerald-500 w-full">
                                    <option value="HIGH">HIGH</option>
                                    <option value="MEDIUM">MEDIUM</option>
                                    <option value="LOW">LOW</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2 pb-2">
                                <span className="text-xs text-zinc-500 uppercase font-bold">Active</span>
                                <button type="button" onClick={() => setStudentForm({ ...studentForm, is_active: !studentForm.is_active })} className={`w-12 h-6 rounded-full p-1 transition-colors ${studentForm.is_active ? 'bg-emerald-600' : 'bg-zinc-800'}`}>
                                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${studentForm.is_active ? 'translate-x-6' : ''}`} />
                                </button>
                            </div>
                        </div>
                        <Button type="submit" className="col-span-2 bg-emerald-600 hover:bg-emerald-700">Create Student <Plus size={14} /></Button>
                    </form>
                    <div className="space-y-2 border-t border-zinc-800 pt-4">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Recent Records</p>
                        {recentStudents.map(s => (
                            <div key={s.id} className="flex items-center justify-between p-2 bg-zinc-800 rounded-lg border border-zinc-800 group">
                                <span className="text-xs text-zinc-400">{s.first_name} {s.last_name}</span>
                                <button onClick={() => handleDelete('student', s.id)} className="text-zinc-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"><Trash size={14} /></button>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Section 2: Course & Relation Builder */}
            <Card className="flex flex-col gap-8">
                <div className="flex items-center gap-3">
                    <Link2 className="text-purple-500" size={24} />
                    <h3 className="text-lg font-semibold text-zinc-100">Course & Relation Builder</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen size={16} className="text-purple-400" />
                            <span className="text-sm font-medium text-zinc-300">1:N Relation (Teacher to Courses)</span>
                        </div>
                        <form onSubmit={handleAddCourse} className="space-y-4 flex-1 flex flex-col">
                            <input placeholder="Course Title" value={courseForm.title} onChange={e => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-purple-500" required />
                            <textarea placeholder="Description" rows={2} value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-purple-500 resize-none" required />
                            <div className="grid grid-cols-2 gap-4">
                                <input placeholder="Price" type="number" step="0.01" value={courseForm.price} onChange={e => setCourseForm({ ...courseForm, price: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-purple-500" required />
                                <select value={courseForm.teacher_id} onChange={e => setCourseForm({ ...courseForm, teacher_id: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-purple-500" required>
                                    <option value="">Select Teacher</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 pt-2">
                                        <span className="text-xs text-zinc-500 uppercase font-bold">Active</span>
                                        <button type="button" onClick={() => setCourseForm({ ...courseForm, is_active: !courseForm.is_active })} className={`w-12 h-6 rounded-full p-1 transition-colors ${courseForm.is_active ? 'bg-purple-600' : 'bg-zinc-800'}`}>
                                            <div className={`w-4 h-4 bg-white rounded-full transition-transform ${courseForm.is_active ? 'translate-x-6' : ''}`} />
                                        </button>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1 flex items-center gap-2">
                                            <Calendar size={10} /> Launch Date
                                        </label>
                                        <input type="datetime-local" value={courseForm.launch_date_time} onChange={e => setCourseForm({ ...courseForm, launch_date_time: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-purple-500" required />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1 flex items-center gap-2">
                                        <Code size={10} /> Curriculum Config (JSONB)
                                    </label>
                                    <textarea placeholder='{"modules": 10}' rows={6} value={courseForm.curriculum_config} onChange={e => setCourseForm({ ...courseForm, curriculum_config: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-3 text-sm font-mono outline-none focus:border-purple-500 resize-none" />
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 mt-auto">Create Course <BookOpen size={14} /></Button>
                        </form>
                    </div>

                    <div className="space-y-4 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                            <RefreshCw size={16} className="text-violet-500" />
                            <span className="text-sm font-medium text-zinc-300">N:M Relation (Enrollments)</span>
                        </div>
                        <form onSubmit={handleAddEnrollment} className="space-y-4 flex-1 flex flex-col">
                            <div className="grid grid-cols-2 gap-4">
                                <select value={enrollmentForm.student_id} onChange={e => setEnrollmentForm({ ...enrollmentForm, student_id: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-amber-500">
                                    <option value="">Select Student</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
                                </select>
                                <select value={enrollmentForm.course_id} onChange={e => setEnrollmentForm({ ...enrollmentForm, course_id: e.target.value })} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm outline-none focus:border-amber-500">
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Calendar size={14} className="text-zinc-600" />
                                </div>
                                <input type="date" value={enrollmentForm.enrollment_date} onChange={e => setEnrollmentForm({ ...enrollmentForm, enrollment_date: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-3 text-sm outline-none focus:border-amber-500" />
                            </div>
                            <div className="flex gap-2">
                                <div className="relative group flex-1">
                                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                        <Search size={14} className="text-zinc-600" />
                                    </div>
                                    <input placeholder="Transaction ID (UUID)" value={enrollmentForm.transaction_id} onChange={e => setEnrollmentForm({ ...enrollmentForm, transaction_id: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-3 text-sm outline-none focus:border-amber-500" />
                                </div>
                                <button type="button" onClick={generateUUID} className="px-4 bg-zinc-800 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-all text-xs font-bold uppercase tracking-widest whitespace-nowrap">Gen</button>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1">Metadata (JSONB)</label>
                                <div className="relative">
                                    <div className="absolute top-3 left-3 flex items-center pointer-events-none">
                                        <Code size={14} className="text-zinc-600" />
                                    </div>
                                    <textarea placeholder='{"key": "value"}' rows={6} value={enrollmentForm.metadata} onChange={e => setEnrollmentForm({ ...enrollmentForm, metadata: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-3 text-sm font-mono outline-none focus:border-amber-500 resize-none" />
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-violet-600 hover:bg-amber-700 mt-auto">Create Enrollment <RefreshCw size={14} /></Button>
                        </form>
                    </div>
                </div>
            </Card>

            {/* Section 3: Relational Tree View */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <Database className="text-indigo-400" size={24} />
                    <h3 className="text-lg font-semibold text-zinc-100">Relational Tree View (360 View)</h3>
                </div>
                <div className="glass rounded-xl overflow-hidden border border-zinc-800 font-sans">
                    <table className="w-full text-base">
                        <thead className="bg-zinc-900 border-b border-zinc-800 uppercase font-bold text-zinc-500 tracking-widest text-xs">
                            <tr>
                                <th className="px-6 py-4 text-left w-12"></th>
                                <th className="px-6 py-4 text-left">Course / ID</th>
                                <th className="px-6 py-4 text-left">Assigned Teacher</th>
                                <th className="px-6 py-4 text-center">Price</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {courses.filter(course => {
                                const enrollmentsList = course.enrollmentsList || enrollments.filter(e => e.course_id === course.id);
                                return enrollmentsList.length > 0;
                            }).map(course => {
                                const isExpanded = expandedCourses.includes(course.id);
                                const teacher = course.teacher || teachers.find(t => t.id === course.teacher_id);
                                const enrollmentsList = course.enrollmentsList || enrollments.filter(e => e.course_id === course.id);

                                return (
                                    <React.Fragment key={course.id}>
                                        <tr className="hover:bg-zinc-800 transition-colors group border-b border-zinc-800 last:border-0">
                                            <td className="px-6 py-4">
                                                <button onClick={() => toggleExpand(course.id)} className={`p-1 hover:bg-zinc-800 rounded transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                                                    <ChevronRight size={14} className="text-zinc-400" />
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-zinc-200 font-medium">{course.title}</span>
                                                    <button onClick={() => setSelectedDetail({ type: 'course', data: course })} className="p-1 text-zinc-600 hover:text-purple-400 transition-colors">
                                                        <Info size={14} />
                                                    </button>
                                                </div>
                                                <div className="text-[11px] text-zinc-500 font-mono mt-0.5">{course.id}</div>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-400">
                                                <div className="flex items-center gap-2">
                                                    <span>{teacher ? `${teacher.firstName || teacher.first_name || ''} ${teacher.lastName || teacher.last_name || ''}` : 'N/A'}</span>
                                                    {teacher && (
                                                        <button onClick={() => setSelectedDetail({ type: 'teacher', data: teacher })} className="p-1 text-zinc-600 hover:text-indigo-400 transition-colors">
                                                            <Info size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center font-mono text-emerald-500">${course.price}</td>
                                            <td className="px-6 py-4 text-center">
                                                <Badge variant={course.isActive || course.is_active ? 'success' : 'warning'}>
                                                    {course.isActive || course.is_active ? 'Active' : 'Draft'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => handleDelete('course', course.id)} className="p-2 text-zinc-600 hover:text-rose-500 transition-colors"><Trash size={14} /></button>
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr>
                                                <td colSpan={6} className="px-12 py-4 bg-zinc-950">
                                                    <div className="border border-zinc-800 rounded-lg overflow-hidden glass-darker">
                                                        <div className="p-3 bg-zinc-800 border-b border-zinc-800 flex items-center gap-2">
                                                            <Users size={14} className="text-emerald-500" />
                                                            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Enrolled Students</span>
                                                        </div>
                                                        <table className="w-full text-xs">
                                                            <thead>
                                                                <tr className="bg-zinc-800 text-zinc-500 border-b border-zinc-800">
                                                                    <th className="text-left px-4 py-2 uppercase tracking-widest text-[10px]">Student Name</th>
                                                                    <th className="text-left px-4 py-2 uppercase tracking-widest text-[10px]">Enrollment Date</th>
                                                                    <th className="text-left px-4 py-2 uppercase tracking-widest text-[10px]">Metadata</th>
                                                                    <th className="w-10 px-4 py-2"></th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-white/5">
                                                                {enrollmentsList.map(enrollment => {
                                                                    const student = enrollment.student || students.find(s => s.id === enrollment.student_id);
                                                                    return (
                                                                        <tr key={enrollment.id} className="hover:bg-zinc-800 text-zinc-400 transition-colors group">
                                                                            <td className="px-4 py-2">
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="text-zinc-300 font-medium">
                                                                                        {student ? `${student.firstName || student.first_name || ''} ${student.lastName || student.last_name || ''}` : 'Unknown'}
                                                                                    </span>
                                                                                    {student && (
                                                                                        <button onClick={() => setSelectedDetail({ type: 'student', data: student })} className="p-1 text-zinc-600 hover:text-emerald-400 transition-colors">
                                                                                            <Info size={12} />
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            </td>
                                                                            <td className="px-4 py-2 font-mono text-xs">{enrollment.enrollmentDate || enrollment.enrollment_date}</td>
                                                                            <td className="px-4 py-2">
                                                                                <code className="bg-zinc-950 px-2 py-0.5 rounded text-xs text-amber-500/80 font-mono">
                                                                                    {typeof enrollment.metadata === 'object' ? JSON.stringify(enrollment.metadata) : enrollment.metadata}
                                                                                </code>
                                                                            </td>
                                                                            <td className="px-4 py-2 text-right">
                                                                                <button onClick={() => handleDelete('enrollment', enrollment.id)} className="text-zinc-600 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition-all"><Trash size={12} /></button>
                                                                            </td>
                                                                        </tr>
                                                                    );
                                                                })}
                                                                {enrollmentsList.length === 0 && (
                                                                    <tr>
                                                                        <td colSpan={4} className="px-4 py-6 text-center text-zinc-600 italic text-xs">No students enrolled in this course.</td>
                                                                    </tr>
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                            {courses.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-600 italic">No courses found. Create one or load data to start.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detail Modal */}
            <DetailModal item={selectedDetail} onClose={() => setSelectedDetail(null)} />
        </div>
    );
};

// --- Dashboard Component (Postman-like) ---

const APIDashboard = () => {
    const [url, setUrl] = useState('{{ baseURL }}');
    const [method, setMethod] = useState('POST');
    const [activeTab, setActiveTab] = useState('query');
    const [envVars, setEnvVars] = useState({
        baseURL: 'https://countries.trevorblades.com',
        projectID: 'QA_M_01',
        apiKey: 'sk_test_12345'
    });

    // --- Environment Management State ---
    const [environments, setEnvironments] = useState([]);
    const [selectedEnvId, setSelectedEnvId] = useState('default');
    const [showEnvModal, setShowEnvModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [envToDelete, setEnvToDelete] = useState(null);
    const [isEnvLoading, setIsEnvLoading] = useState(false);
    const [newEnvForm, setNewEnvForm] = useState({ name: '', baseURL: '', projectID: '', apiKey: '' });

    // --- Persistence Logic ---
    const dbApiUrl = import.meta.env.VITE_DB_API_URL;

    const loadEnvironments = async () => {
        if (!dbApiUrl) return;
        setIsEnvLoading(true);
        try {
            const query = `
                query GetEnvironments {
                    environment {
                    items {
                    id
                            name
                projectId
                baseUrl
                apiKey
                        }
                    }
                }
                `;
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: getDbHeaders(),
                body: JSON.stringify({ query })
            });
            if (res.ok) {
                const result = await res.json();
                const items = result?.data?.environment?.items;
                if (Array.isArray(items)) {
                    // Map API fields (baseUrl/projectId) to local fields (baseURL/projectID) for consistency
                    const mappedItems = items.map(item => ({
                        ...item,
                        baseURL: item.baseUrl || item.baseURL,
                        projectID: item.projectId || item.projectID
                    }));
                    setEnvironments(mappedItems);

                    // Auto-select first if none selected
                    if (mappedItems.length > 0 && selectedEnvId === 'default') {
                        handleEnvChange(mappedItems[0].id, mappedItems);
                    }
                }
            }
        } catch (e) {
            console.error("Failed to load environments", e);
        } finally {
            setIsEnvLoading(false);
        }
    };

    const deleteEnvironment = (id) => {
        const env = environments.find(e => e.id === id);
        if (env) {
            setEnvToDelete(env);
            setShowDeleteModal(true);
        }
    };

    const confirmDelete = async () => {
        if (!envToDelete) return;

        const id = envToDelete.id;
        setIsEnvLoading(true);
        setShowDeleteModal(false);

        if (dbApiUrl) {
            try {
                const mutation = `
                mutation DeleteEnvironment {
                    deleteEnvironment(id: "${id}")
                    }
                `;
                const res = await fetch(dbApiUrl, {
                    method: 'POST',
                    headers: getDbHeaders(),
                    body: JSON.stringify({ query: mutation })
                });

                if (res.ok) {
                    await loadEnvironments(); // Refresh from DB
                }
            } catch (e) {
                console.error("Failed to delete environment", e);
                setIsEnvLoading(false);
            }
        } else {
            // Fallback for local testing
            setEnvironments(environments.filter(e => e.id !== id));
            setIsEnvLoading(false);
        }

        if (selectedEnvId === id) {
            setSelectedEnvId('default');
        }

        setEnvToDelete(null);
    };

    const saveNewEnvironment = async () => {
        if (!newEnvForm.name || !newEnvForm.baseURL) return;

        const envToSave = { ...newEnvForm, id: Date.now().toString() };

        // Optimistic update
        const updatedEnvs = [...environments, envToSave];
        setEnvironments(updatedEnvs);
        setShowEnvModal(false);
        setNewEnvForm({ name: '', baseURL: '', projectID: '', apiKey: '' });

        if (dbApiUrl) {
            setIsEnvLoading(true);
            try {
                const mutation = `
                mutation CreateEnvironment {
                    createEnvironment(
                        input: {
                    name: "${envToSave.name}",
                apiKey: "${envToSave.apiKey}",
                baseUrl: "${envToSave.baseURL}",
                projectId: "${envToSave.projectID || import.meta.env.VITE_DB_PROJECT_ID}"
                            }
                ) {
                    id
                            projectId
                        }
                    }
                `;

                const res = await fetch(dbApiUrl, {
                    method: 'POST',
                    headers: getDbHeaders(),
                    body: JSON.stringify({ query: mutation })
                });

                if (res.ok) {
                    await loadEnvironments(); // Refresh from DB to get the real ID
                }
            } catch (e) {
                console.error("Failed to save environment to DB", e);
                setIsEnvLoading(false);
            }
        } else {
            // Fallback for local testing
            setEnvironments([...environments, envToSave]);
        }
    };

    React.useEffect(() => {
        loadEnvironments();
    }, []);

    const handleEnvChange = (id, currentEnvs = environments) => {
        const env = currentEnvs.find(e => e.id === id);
        if (env) {
            setSelectedEnvId(id);
            setEnvVars({
                baseURL: env.baseURL || env.baseUrl,
                projectID: env.projectID || env.projectId,
                apiKey: env.apiKey
            });
        }
    };

    const [headers, setHeaders] = useState([
        { active: true, key: 'Content-Type', value: 'application/json', isBase: true },
        { active: true, key: 'X-Project-Id', value: '{{ projectID }}', isBase: true },
        { active: true, key: 'Authorization', value: '{{ apiKey }}', isBase: true }
    ]);
    const [query, setQuery] = useState(`query getVisualData {
  visualData {
    items {
      title
      refId
      rating
      metadata
      url
    }
  }
}`);
    const [response, setResponse] = useState(null);
    const [showConfig, setShowConfig] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const substituteVariables = (text) => {
        let result = text;
        Object.entries(envVars).forEach(([key, value]) => {
            const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
            result = result.replace(regex, value);
        });
        return result;
    };

    const handleSend = async () => {
        setIsLoading(true);
        setResponse(null);
        const startTime = performance.now();

        const finalUrl = substituteVariables(url);
        const finalHeaders = {};
        headers.forEach(h => {
            if (h.active) {
                finalHeaders[h.key] = substituteVariables(h.value);
            }
        });

        try {
            const options = {
                method,
                headers: finalHeaders,
            };

            if (method !== 'GET' && method !== 'HEAD') {
                options.body = JSON.stringify({ query: substituteVariables(query) });
            }

            const res = await fetch(finalUrl, options);
            const endTime = performance.now();
            const status = res.status;
            const statusText = res.statusText;
            const data = await res.json();

            const size = new Blob([JSON.stringify(data)]).size;
            const sizeStr = size > 1024 ? `${(size / 1024).toFixed(2)} KB` : `${size} B`;

            setResponse({
                status,
                statusText,
                time: `${Math.round(endTime - startTime)}ms`,
                size: sizeStr,
                data
            });
        } catch (error) {
            setResponse({
                status: 'Error',
                statusText: error.message,
                time: '--',
                size: '--',
                data: { error: "Network Error or CORS issue. Please check the endpoint and console for details." }
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] gap-4 animate-in fade-in duration-500">
            <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold tracking-tight text-zinc-100">API Dashboard</h2>
                    <div className="h-6 w-px bg-zinc-800" />
                    <div className="flex items-center gap-2">
                        <Globe size={14} className="text-zinc-500" />
                        <span className="text-sm font-medium text-zinc-400">
                            {environments.find(e => e.id === selectedEnvId)?.name || 'Default'}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="success">Online</Badge>
                </div>
            </div>

            {/* Header Bar */}
            <div className="flex items-center gap-2 p-2 glass rounded-lg">
                <select
                    className="bg-zinc-800 border-none rounded text-xs font-bold px-3 py-2 text-indigo-400 cursor-pointer"
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                >
                    <option>GET</option>
                    <option>POST</option>
                    <option>PUT</option>
                    <option>DELETE</option>
                </select>
                <div className="flex-1 relative group">
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full bg-zinc-800 border border-zinc-800/50 rounded px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                        placeholder="Enter request URL"
                    />
                    <div className="absolute left-0 -bottom-6 text-xs text-zinc-600 opacity-0 group-focus-within:opacity-100 transition-opacity whitespace-nowrap">
                        Final URL: {substituteVariables(url)}
                    </div>
                </div>
                <Button onClick={handleSend} disabled={isLoading}>
                    {isLoading ? <Activity className="animate-spin" size={16} /> : <Send size={16} />}
                    Send
                </Button>
            </div>

            <div className="flex flex-1 gap-4 overflow-hidden">
                {/* Left Panel: Request */}
                <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                    <div className="flex gap-4 border-b border-zinc-800 px-2">
                        {['query', 'headers', 'environments'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-2 px-2 text-sm font-medium transition-colors relative ${activeTab === tab ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-auto py-2">
                        {activeTab === 'query' && (
                            <div className="h-full bg-zinc-950 rounded border border-zinc-800 p-4 font-mono text-sm group relative">
                                <textarea
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    className="w-full h-full bg-transparent resize-none focus:outline-none text-zinc-300 overflow-auto"
                                    spellCheck="false"
                                />
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Badge variant="warning">GraphQL</Badge>
                                </div>
                            </div>
                        )}

                        {activeTab === 'headers' && (
                            <div className="glass overflow-hidden rounded-lg">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-zinc-800 bg-zinc-800">
                                            <th className="w-10 px-4 py-3"></th>
                                            <th className="text-left px-4 py-3 font-semibold text-zinc-400">Key</th>
                                            <th className="text-left px-4 py-3 font-semibold text-zinc-400">Value</th>
                                            <th className="w-10 px-4 py-3"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 font-mono text-sm text-zinc-400">
                                        {headers.map((header, idx) => (
                                            <tr key={idx} className="border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors">
                                                <td className="px-4 py-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={header.active}
                                                        onChange={() => {
                                                            const newHeaders = [...headers];
                                                            newHeaders[idx].active = !newHeaders[idx].active;
                                                            setHeaders(newHeaders);
                                                        }}
                                                        className="w-4 h-4 rounded border-zinc-800 bg-zinc-800 text-indigo-400 focus:ring-blue-500 cursor-pointer"
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <input
                                                        value={header.key}
                                                        onChange={(e) => {
                                                            const newHeaders = [...headers];
                                                            newHeaders[idx].key = e.target.value;
                                                            setHeaders(newHeaders);
                                                        }}
                                                        className="bg-transparent border-none focus:ring-0 text-zinc-200 font-bold w-full"
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <input
                                                        value={header.value}
                                                        onChange={(e) => {
                                                            const newHeaders = [...headers];
                                                            newHeaders[idx].value = e.target.value;
                                                            setHeaders(newHeaders);
                                                        }}
                                                        className="bg-transparent border-none focus:ring-0 text-zinc-400 w-full"
                                                    />
                                                </td>
                                                <td className="px-4 py-2 text-right">
                                                    {!header.isBase && (
                                                        <button
                                                            onClick={() => {
                                                                setHeaders(headers.filter((_, i) => i !== idx));
                                                            }}
                                                            className="text-zinc-600 hover:text-rose-500 transition-colors"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr>
                                            <td colSpan={4} className="px-4 py-2">
                                                <button
                                                    onClick={() => setHeaders([...headers, { active: true, key: '', value: '' }])}
                                                    className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
                                                >
                                                    <Plus size={12} /> Add new header
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'environments' && (
                            <div className="p-4 pt-8 space-y-4 h-full flex flex-col">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Saved Environments</h4>
                                    <div className="relative group/add">
                                        <button
                                            onClick={() => setShowEnvModal(true)}
                                            className="p-1 hover:bg-zinc-800 rounded text-indigo-400 transition-colors"
                                        >
                                            <Plus size={16} />
                                        </button>
                                        <div className="absolute right-0 -top-10 px-2 py-1.5 rounded bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-[100] pointer-events-none shadow-2xl">
                                            Add New Environment
                                            <div className="absolute -bottom-1.5 right-2 w-2.5 h-2.5 bg-zinc-800 border-r border-b border-zinc-800 rotate-45" />
                                        </div>
                                    </div>
                                </div>
                                <div className="glass overflow-auto rounded-lg flex-1 min-h-[200px] relative">
                                    {isEnvLoading && (
                                        <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] z-20 flex items-center justify-center">
                                            <Activity className="animate-spin text-indigo-400" size={32} />
                                        </div>
                                    )}
                                    <table className="w-full text-sm">
                                        <thead className="sticky top-0 bg-background/95 backdrop-blur z-10">
                                            <tr className="border-b border-zinc-800 bg-zinc-800">
                                                <th className="w-10 px-4 py-3"></th>
                                                <th className="text-left px-4 py-3 font-semibold text-zinc-400">ID</th>
                                                <th className="text-left px-4 py-3 font-semibold text-zinc-400">Environment</th>
                                                <th className="text-left px-4 py-3 font-semibold text-zinc-400">Base URL</th>
                                                <th className="text-left px-4 py-3 font-semibold text-zinc-400">Project ID</th>
                                                <th className="text-left px-4 py-3 font-semibold text-zinc-400">API Key</th>
                                                <th className="w-10 px-4 py-3"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 font-mono text-sm text-zinc-400">
                                            {environments.map((env) => (
                                                <tr key={env.id} className={`border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors ${selectedEnvId === env.id ? 'bg-indigo-500/5' : ''}`}>
                                                    <td className="px-4 py-2">
                                                        <input
                                                            type="radio"
                                                            name="env-selector"
                                                            checked={selectedEnvId === env.id}
                                                            onChange={() => handleEnvChange(env.id)}
                                                            className="w-4 h-4 rounded-full border-zinc-800 bg-zinc-800 text-indigo-400 focus:ring-blue-500 cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-2 text-zinc-500 font-mono text-xs">••••••••</td>
                                                    <td className="px-4 py-2 font-bold text-zinc-200">{env.name}</td>
                                                    <td className="px-4 py-2 text-zinc-400 truncate max-w-[150px]">{env.baseUrl || env.baseURL}</td>
                                                    <td className="px-4 py-2 text-zinc-400">{env.projectId || env.projectID}</td>
                                                    <td className="px-4 py-2 text-zinc-400 font-mono text-xs">••••••••</td>
                                                    <td className="px-4 py-2 text-right">
                                                        <button
                                                            onClick={() => deleteEnvironment(env.id)}
                                                            className="text-zinc-600 hover:text-rose-500 transition-colors"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {environments.length === 0 && (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-12 text-center text-zinc-600 italic">
                                                        No environments found. Click the (+) icon to add one.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Response */}
                <div className="w-1/3 flex flex-col gap-4 overflow-hidden border-l border-zinc-800 pl-4">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-500 uppercase tracking-widest py-1">
                        <span>Response Body</span>
                        {response && (
                            <div className="flex gap-4">
                                <span className={response.status === 'Error' ? 'text-rose-500' : 'text-emerald-500'}>
                                    Status: {response.status} {response.statusText}
                                </span>
                                <span>{response.time}</span>
                                <span>{response.size}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 bg-zinc-950/50 rounded-lg border border-zinc-800 p-4 font-mono text-xs overflow-auto text-zinc-300">
                        {isLoading ? (
                            <div className="h-full flex items-center justify-center">
                                <Activity className="animate-spin text-indigo-400" size={32} />
                            </div>
                        ) : response ? (
                            <pre className="animate-in slide-in-from-top-2 duration-300">
                                {JSON.stringify(response.data, null, 2)}
                            </pre>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-2 text-center px-4">
                                <Globe size={32} strokeWidth={1} />
                                <p>Enter a GraphQL endpoint and Click Send to see the response</p>
                                <p className="text-xs text-zinc-700">Try use: https://countries.trevorblades.com/</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* New Environment Modal */}
            {showEnvModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-md" onClick={() => setShowEnvModal(false)} />
                    <div className="relative w-full max-w-md glass-darker p-8 border border-zinc-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-zinc-100">New Environment</h3>
                            <button onClick={() => setShowEnvModal(false)} className="text-zinc-500 hover:text-zinc-100"><Plus size={20} className="rotate-45" /></button>
                        </div>

                        <div className="space-y-4">
                            {[
                                { label: 'Environment Name', key: 'name', placeholder: 'e.g. Production' },
                                { label: 'Base URL', key: 'baseURL', placeholder: 'https://api.example.com' },
                                { label: 'Project ID', key: 'projectID', placeholder: 'QA_PROD_01' },
                                { label: 'API Key', key: 'apiKey', placeholder: 'sk_prod_...', isSecret: true }
                            ].map(field => (
                                <div key={field.key} className="space-y-1.5">
                                    <label className="text-xs text-zinc-500 font-bold uppercase tracking-wider">{field.label}</label>
                                    <input
                                        type={field.isSecret ? 'password' : 'text'}
                                        placeholder={field.placeholder}
                                        value={newEnvForm[field.key]}
                                        onChange={(e) => setNewEnvForm({ ...newEnvForm, [field.key]: e.target.value })}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-200 focus:border-indigo-500/50 outline-none transition-colors"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-3 mt-8">
                            <Button variant="secondary" className="flex-1 justify-center" onClick={() => setShowEnvModal(false)}>Cancel</Button>
                            <Button
                                className="flex-1 justify-center"
                                onClick={saveNewEnvironment}
                                disabled={isEnvLoading || !newEnvForm.name || !newEnvForm.baseURL}
                            >
                                {isEnvLoading ? <Activity className="animate-spin" size={16} /> : 'Create Environment'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && envToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-md" onClick={() => setShowDeleteModal(false)} />
                    <div className="relative w-full max-w-sm glass-darker p-8 border border-zinc-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mb-2">
                                <AlertCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-zinc-100">Delete Environment?</h3>
                            <p className="text-zinc-400 text-sm">
                                Are you sure you want to delete <span className="text-zinc-100 font-bold">{envToDelete.name}</span>? This action cannot be undone.
                            </p>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <Button variant="secondary" className="flex-1 justify-center" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
                            <Button
                                className="flex-1 justify-center bg-rose-600 hover:bg-rose-700 text-zinc-100"
                                onClick={confirmDelete}
                                disabled={isEnvLoading}
                            >
                                {isEnvLoading ? <Activity className="animate-spin" size={16} /> : 'Delete'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Settings Panel (Overlay/Sidebar-like) */}
            {showConfig && (
                <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-zinc-950 backdrop-blur-sm" onClick={() => setShowConfig(false)} />
                    <div className="relative w-96 glass-darker h-full p-8 border-l border-zinc-800 animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-bold">Environment Settings</h3>
                            <button onClick={() => setShowConfig(false)} className="text-zinc-500 hover:text-zinc-100"><Terminal size={18} /></button>
                        </div>

                        <div className="space-y-6">
                            <div className="p-4 rounded-lg bg-blue-500/5 border border-indigo-500/50">
                                <p className="text-xs text-indigo-400 leading-relaxed italic">
                                    Tip: Use double curly braces like {"{{variableName}}"} to inject environment variables into your requests.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-sm font-semibold text-zinc-400">Default Variables</h4>
                                <div className="space-y-3">
                                    {Object.entries(envVars).map(([key, value]) => (
                                        <div key={key} className="space-y-1">
                                            <span className="text-xs text-zinc-600 font-bold uppercase">{key}</span>
                                            <input
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs font-mono text-zinc-300"
                                                value={value}
                                                type={key === 'apiKey' ? 'password' : 'text'}
                                                onChange={(e) => setEnvVars({ ...envVars, [key]: e.target.value })}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-8">
                                <Button className="w-full justify-center" onClick={() => setShowConfig(false)}>Close</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- GraphQL Runner Page Component ---

const GraphQLRunnerPage = () => {
    const [activeTab, setActiveTab] = useState('individual');
    const [explorer, setExplorer] = useState([]);
    const [isExplorerLoading, setIsExplorerLoading] = useState(true);

    const [activeQuery, setActiveQuery] = useState(null);
    const [queryCode, setQueryCode] = useState('');
    const [variablesCode, setVariablesCode] = useState('{ }');
    const [responseJson, setResponseJson] = useState(null);
    const [isExecuting, setIsExecuting] = useState(false);

    // Add Query Modal State
    const [isAddQueryModalOpen, setIsAddQueryModalOpen] = useState(false);
    const [schemaFields, setSchemaFields] = useState({ queries: [], mutations: [], typesByName: {} });
    const [isSchemaLoading, setIsSchemaLoading] = useState(false);
    const [addForm, setAddForm] = useState({ name: '', folder: '', typeQuery: 'query', orderId: 1, queryCode: '', variablesCode: '{ }' });
    const [addModalTab, setAddModalTab] = useState('query');
    const [addModalSearch, setAddModalSearch] = useState('');
    const [addQueryResponse, setAddQueryResponse] = useState(null);
    const [isAddQueryExecuting, setIsAddQueryExecuting] = useState(false);

    const getNamedType = (type) => {
        if (!type) return null;
        if (type.name) return type;
        if (type.ofType) return getNamedType(type.ofType);
        return null;
    };

    const generateQueryString = (fieldName, isMutation, schemaContext) => {
        const { typesByName, queryTypeName, mutationTypeName } = schemaContext;
        const rootTypeName = isMutation ? mutationTypeName : queryTypeName;
        const rootType = typesByName[rootTypeName];
        if (!rootType) return { queryCode: '', variablesCode: '{ }' };

        const field = rootType.fields?.find(f => f.name === fieldName);
        if (!field) return { queryCode: '', variablesCode: '{ }' };

        let queryStr = isMutation ? 'mutation ' : 'query ';
        let argsStr = '';
        let varsStr = '';
        let variablesObj = {};

        if (field.args && field.args.length > 0) {
            const argsDefs = field.args.map(arg => {
                const buildTypeStr = (t) => {
                    if (!t) return 'String';
                    if (t.kind === 'NON_NULL') return buildTypeStr(t.ofType) + '!';
                    if (t.kind === 'LIST') return '[' + buildTypeStr(t.ofType) + ']';
                    return t.name || 'String';
                };
                const tStr = buildTypeStr(arg.type);
                variablesObj[arg.name] = "";
                return `$${arg.name}: ${tStr}`;
            });
            argsStr = '(' + argsDefs.join(', ') + ')';

            const fieldArgs = field.args.map(arg => `${arg.name}: $${arg.name}`);
            varsStr = '(' + fieldArgs.join(', ') + ')';
        }

        queryStr += `My${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}${argsStr} {\n`;
        queryStr += `  ${fieldName}${varsStr}`;

        const returnType = getNamedType(field.type);
        if (returnType && (returnType.kind === 'OBJECT' || returnType.kind === 'INTERFACE')) {
            queryStr += ' {\n';
            const tDef = typesByName[returnType.name];
            if (tDef && tDef.fields) {
                const hasItems = tDef.fields.some(f => f.name === 'items');
                if (hasItems) {
                    const countField = tDef.fields.some(f => f.name === 'count');
                    if (countField) queryStr += `    count\n`;

                    queryStr += `    items {\n`;
                    const itemsField = tDef.fields.find(f => f.name === 'items');
                    const itemsType = getNamedType(itemsField?.type);
                    const itemsDef = typesByName[itemsType?.name];
                    if (itemsDef && itemsDef.fields) {
                        itemsDef.fields.forEach(f => {
                            const fType = getNamedType(f.type);
                            if (fType && (fType.kind === 'SCALAR' || fType.kind === 'ENUM')) {
                                queryStr += `      ${f.name}\n`;
                            }
                        });
                    }
                    queryStr += `    }\n`;
                } else {
                    tDef.fields.forEach(f => {
                        const fType = getNamedType(f.type);
                        if (fType && (fType.kind === 'SCALAR' || fType.kind === 'ENUM')) {
                            queryStr += `    ${f.name}\n`;
                        }
                    });
                }
            }
            queryStr += '  }\n';
        } else {
            queryStr += '\n';
        }
        queryStr += '}';

        return { queryCode: queryStr, variablesCode: JSON.stringify(variablesObj, null, 2) };
    };

    const fetchSchema = async () => {
        setIsSchemaLoading(true);
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
                        query IntrospectionQuery {
                            __schema {
                                queryType { name }
                                mutationType { name }
                                types {
                                    name
                                    kind
                                    fields {
                                        name
                                        description
                                        args {
                                            name
                                            type {
                                                name
                                                kind
                                                ofType { name kind ofType { name kind ofType { name kind } } }
                                            }
                                        }
                                        type {
                                            name
                                            kind
                                            ofType { name kind ofType { name kind ofType { name kind } } }
                                        }
                                    }
                                }
                            }
                        }
                    `
                })
            });
            const { data } = await res.json();
            if (data && data.__schema) {
                const queryTypeName = data.__schema.queryType?.name || 'Query';
                const mutationTypeName = data.__schema.mutationType?.name || 'Mutation';

                const typesByName = {};
                data.__schema.types?.forEach(t => { typesByName[t.name] = t; });

                const queryTypeObj = typesByName[queryTypeName] || {};
                const mutationTypeObj = typesByName[mutationTypeName] || {};

                setSchemaFields({
                    queries: queryTypeObj.fields || [],
                    mutations: mutationTypeObj.fields || [],
                    typesByName,
                    queryTypeName,
                    mutationTypeName
                });
            }
        } catch (error) {
            console.error("Error fetching schema:", error);
        } finally {
            setIsSchemaLoading(false);
        }
    };

    const handleTestAddQuery = async () => {
        setIsAddQueryExecuting(true);
        setAddQueryResponse(null);
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            let variables = {};
            try {
                if (addForm.variablesCode) variables = JSON.parse(addForm.variablesCode);
            } catch (e) {
                console.error("Invalid variables JSON mapping:", e);
                setAddQueryResponse({ error: "Invalid variables JSON" });
                return;
            }

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: addForm.queryCode,
                    variables: variables
                })
            });
            const data = await res.json();
            setAddQueryResponse(data);
        } catch (error) {
            console.error("Error executing query:", error);
            setAddQueryResponse({ error: error.message });
        } finally {
            setIsAddQueryExecuting(false);
        }
    };


    // Testing Engine State
    const [testCode, setTestCode] = useState(`pm.test("Status is 200", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('data');
});
`);
    const [testResults, setTestResults] = useState([]);
    const [activeEditorTab, setActiveEditorTab] = useState('variables');
    const [activeResultTab, setActiveResultTab] = useState('response');

    // Resizable Splitter State
    const [editorHeight, setEditorHeight] = useState(400);
    const [isResizing, setIsResizing] = useState(false);

    // Handle Resize
    const handleMouseMove = useCallback((e) => {
        if (!isResizing) return;
        // Calculate new height based on mouse position relative to editor container
        const newHeight = e.clientY - 220; // Adjusted for header/tabs offset
        if (newHeight > 100 && newHeight < window.innerHeight - 300) {
            setEditorHeight(newHeight);
        }
    }, [isResizing]);

    const handleMouseUp = useCallback(() => {
        setIsResizing(false);
    }, []);

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing, handleMouseMove, handleMouseUp]);

    const fetchExplorerData = useCallback(async () => {
        setIsExplorerLoading(true);
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
                        query GetQueries {
                          queries {
                            items {
                              id
                              nameFolder
                              nameQuery
                              query
                              variables
                              typeQuery
                              orderId
                              tests
                            }
                          }
                        }
                    `
                })
            });

            const { data } = await res.json();
            if (data?.queries?.items) {
                // Transform flat items into folders
                const foldersMap = {};
                data.queries.items.forEach(item => {
                    if (!foldersMap[item.nameFolder]) {
                        foldersMap[item.nameFolder] = {
                            id: `f-${item.nameFolder}`,
                            name: item.nameFolder,
                            type: 'folder',
                            children: []
                        };
                    }
                    const varsFormatted = typeof item.variables === 'object'
                        ? JSON.stringify(item.variables, null, 2)
                        : (item.variables || '{ }');

                    foldersMap[item.nameFolder].children.push({
                        id: item.id,
                        name: item.nameQuery,
                        type: 'query',
                        code: item.query,
                        vars: varsFormatted,
                        typeQuery: item.typeQuery,
                        orderId: item.orderId,
                        tests: item.tests
                    });
                });

                // Sort children in each folder by orderId
                const explorerData = Object.values(foldersMap).map(folder => ({
                    ...folder,
                    children: folder.children.sort((a, b) => (a.orderId || 0) - (b.orderId || 0))
                }));

                setExplorer(explorerData);
            }
        } catch (error) {
            console.error("Error fetching explorer data:", error);
        } finally {
            setIsExplorerLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExplorerData();
    }, [fetchExplorerData]);

    // Save Modal State
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [saveForm, setSaveForm] = useState({ name: '', folder: '', orderId: 1, typeQuery: 'query' });

    // Batch Runner State
    const [selectedItems, setSelectedItems] = useState(new Set());
    const [expandedFoldersState, setExpandedFoldersState] = useState(new Set());
    const [batchResults, setBatchResults] = useState([]);
    const [isBatchRunning, setIsBatchRunning] = useState(false);

    const expandedFolders = useRef(new Set(['f2'])); // Default open Users

    const formatGraphQL = (code) => {
        if (!code) return '';
        try {
            let indent = 0;
            // Normalize spaces and add newlines around braces and commas
            const cleaned = code
                .replace(/\s+/g, ' ')
                .replace(/\{/g, ' {\n')
                .replace(/\}/g, '\n}\n')
                .replace(/,/g, ',\n');

            return cleaned
                .split('\n')
                .filter(line => line.trim() !== '')
                .flatMap(line => {
                    const trimmed = line.trim();
                    // Don't split if it's a structural line or contains a colon (argument pair)
                    if (trimmed.includes('{') || trimmed.includes('}') || trimmed.includes(':') ||
                        trimmed.startsWith('query') || trimmed.startsWith('mutation') ||
                        trimmed.startsWith('subscription') || trimmed.startsWith('fragment')) {
                        return [trimmed];
                    }
                    // Split simple field lists by space
                    return trimmed.split(/\s+/);
                })
                .map(line => {
                    const trimmed = line.trim();
                    if (!trimmed) return null;
                    if (trimmed.startsWith('}')) indent--;
                    const formatted = '  '.repeat(Math.max(0, indent)) + trimmed;
                    if (trimmed.endsWith('{')) indent++;
                    return formatted;
                })
                .filter(Boolean)
                .join('\n');
        } catch (e) {
            console.error("Format error:", e);
            return code;
        }
    };

    const handleLoadQuery = (q) => {
        setActiveQuery(q);
        setQueryCode(formatGraphQL(q.code));
        setVariablesCode(q.vars);
        setResponseJson(null);
        setTestResults([]);

        // Load tests from DB or use default example
        if (q.tests && q.tests.trim() !== "") {
            setTestCode(q.tests);
        } else {
            setTestCode(`pm.test("Status is 200", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('data');
});
`);
        }
    };

    const runTestingEngine = (resp, code, silent = false) => {
        const results = [];
        const test = (name, callback) => {
            try {
                callback();
                results.push({ name, status: 'pass' });
            } catch (err) {
                results.push({ name, status: 'fail', message: err.message });
            }
        };

        // pm.expect implementation (minimal but functional)
        const expect = (val) => {
            const handlers = {
                to: {
                    be: {
                        equal: (expected) => {
                            if (val !== expected) throw new Error(`Expected ${expected} but got ${val}`);
                        },
                        a: (type) => {
                            if (typeof val !== type) throw new Error(`Expected type ${type} but got ${typeof val}`);
                        },
                        an: (type) => {
                            if (typeof val !== type) throw new Error(`Expected type ${type} but got ${typeof val}`);
                        }
                    },
                    equal: (expected) => {
                        if (val !== expected) throw new Error(`Expected ${expected} but got ${val}`);
                    },
                    eql: (expected) => {
                        // Deep equal check via JSON stringify
                        if (JSON.stringify(val) !== JSON.stringify(expected)) {
                            throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(val)}`);
                        }
                    },
                    have: {
                        property: (prop) => {
                            if (val === null || val === undefined || !Object.prototype.hasOwnProperty.call(val, prop)) {
                                throw new Error(`Expected to have property "${prop}"`);
                            }
                        }
                    },
                    include: (item) => {
                        if (Array.isArray(val)) {
                            if (!val.includes(item)) throw new Error(`Expected array to include ${item}`);
                        } else if (typeof val === 'string') {
                            if (!val.includes(item)) throw new Error(`Expected string to include "${item}"`);
                        } else if (typeof val === 'object' && val !== null) {
                            if (!(item in val)) throw new Error(`Expected object to have key "${item}"`);
                        }
                    }
                }
            };
            return handlers;
        };

        const pm = {
            test,
            expect,
            response: {
                json: () => resp,
                status: 200 // Mock status
            },
            jsonData: resp
        };

        try {
            // Execution context
            const context = {
                response: resp,
                jsonData: resp,
                test,
                expect,
                pm,
                console
            };

            const execute = new Function(...Object.keys(context), code);
            execute(...Object.values(context));

            if (!silent) setTestResults(results);
            return results;
        } catch (error) {
            const errorResult = [{ name: "Script Error", status: 'error', message: error.message }];
            if (!silent) {
                setTestResults(errorResult);
                setActiveResultTab('test_results');
            }
            return errorResult;
        }
    };

    const handleRun = async () => {
        setIsExecuting(true);
        setResponseJson(null);
        setActiveResultTab('response');
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            if (!dbApiUrl) throw new Error("VITE_DB_API_URL is not defined in .env");

            let variables = {};
            try {
                variables = JSON.parse(variablesCode);
            } catch (e) {
                throw new Error("Invalid variables JSON: " + e.message);
            }

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: queryCode,
                    variables
                })
            });

            const data = await res.json();
            setResponseJson(data);

            // Execute Tests
            if (testCode.trim()) {
                runTestingEngine(data, testCode);
            }
        } catch (error) {
            setResponseJson({
                errors: [{ message: error.message }]
            });
            setTestResults([{ name: "Execution Error", status: 'error', message: error.message }]);
        } finally {
            setIsExecuting(false);
        }
    };

    const handleSave = async () => {
        if (!saveForm.name || !saveForm.folder) return;

        setIsExecuting(true);
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            let variablesStr = "{}";
            try {
                const parsed = JSON.parse(variablesCode || '{}');
                variablesStr = JSON.stringify(parsed);
            } catch (e) {
                console.error("Invalid variables JSON for save:", e);
                variablesStr = variablesCode || '{}';
            }

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
                        mutation createQueries($input: QueriesCreateInput!) {
                          createQueries(input: $input) {
                            id
                            nameFolder
                            nameQuery
                            orderId
                            tests
                          }
                        }
                    `,
                    variables: {
                        input: {
                            nameFolder: saveForm.folder,
                            nameQuery: saveForm.name,
                            orderId: parseInt(saveForm.orderId) || 1,
                            query: queryCode,
                            variables: variablesStr,
                            typeQuery: saveForm.typeQuery,
                            tests: testCode
                        }
                    }
                })
            });

            const data = await res.json();
            if (data.errors) {
                throw new Error(data.errors[0].message);
            }

            setIsSaveModalOpen(false);
            setSaveForm({ name: '', folder: '', orderId: 1, typeQuery: 'query' });
            fetchExplorerData();
        } catch (error) {
            console.error("Error saving query:", error);
            alert("Error saving query: " + error.message);
        } finally {
            setIsExecuting(false);
        }
    };

    const handleUpdate = async () => {
        if (!activeQuery || !saveForm.name || !saveForm.folder) return;

        const isConfirmed = window.confirm("¿Está seguro de actualizar el actual query?");
        if (!isConfirmed) return;

        setIsExecuting(true);
        try {
            const dbApiUrl = import.meta.env.VITE_DB_API_URL;
            let variablesStr = "{}";
            try {
                const parsed = JSON.parse(variablesCode || '{}');
                variablesStr = JSON.stringify(parsed);
            } catch (e) {
                console.error("Invalid variables JSON for update:", e);
                variablesStr = variablesCode || '{}';
            }

            const res = await fetch(dbApiUrl, {
                method: 'POST',
                headers: {
                    ...getDbHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: `
                        mutation updateQueries($id: String!, $input: QueriesUpdateInput!) {
                          updateQueries(id: $id, input: $input) {
                            id
                            nameFolder
                            nameQuery
                            orderId
                          }
                        }
                    `,
                    variables: {
                        id: activeQuery.id,
                        input: {
                            nameFolder: saveForm.folder,
                            nameQuery: saveForm.name,
                            orderId: parseInt(saveForm.orderId) || 1,
                            query: queryCode,
                            variables: variablesStr,
                            typeQuery: saveForm.typeQuery,
                            tests: testCode
                        }
                    }
                })
            });

            const data = await res.json();
            if (data.errors) {
                throw new Error(data.errors[0].message);
            }

            setIsUpdateModalOpen(false);
            setSaveForm({ name: '', folder: '', orderId: 1, typeQuery: 'query' });
            fetchExplorerData();
        } catch (error) {
            console.error("Error updating query:", error);
            alert("Error updating query: " + error.message);
        } finally {
            setIsExecuting(false);
        }
    };

    const toggleSelection = (id) => {
        const newSet = new Set(selectedItems);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedItems(newSet);
    };

    const toggleFolderSelection = (folder) => {
        const newSelected = new Set(selectedItems);
        const childrenIds = folder.children.map(q => q.id);
        const allSelected = childrenIds.every(id => newSelected.has(id));

        if (allSelected) {
            childrenIds.forEach(id => newSelected.delete(id));
        } else {
            childrenIds.forEach(id => newSelected.add(id));
        }
        setSelectedItems(newSelected);
    };

    const toggleFolderExpansion = (folderId) => {
        const newExpanded = new Set(expandedFoldersState);
        if (newExpanded.has(folderId)) {
            newExpanded.delete(folderId);
        } else {
            newExpanded.add(folderId);
        }
        setExpandedFoldersState(newExpanded);
    };

    const runBatch = async () => {
        setIsBatchRunning(true);
        const allQueries = explorer.flatMap(f => f.children);

        // Prepare initial results state
        const initialResults = Array.from(selectedItems).map(id => {
            const q = allQueries.find(item => item.id === id);
            return {
                id,
                name: q?.name || id,
                status: 'pending',
                time: 0,
                testStats: { passed: 0, total: 0 }
            };
        });
        setBatchResults(initialResults);

        const dbApiUrl = import.meta.env.VITE_DB_API_URL;
        const headers = {
            ...getDbHeaders(),
            'Content-Type': 'application/json',
        };

        for (let i = 0; i < initialResults.length; i++) {
            const current = initialResults[i];
            const qData = allQueries.find(item => item.id === current.id);

            if (!qData) continue;

            const startTime = performance.now();
            let status = 'error';
            let testStats = { passed: 0, total: 0 };

            try {
                let variables = {};
                try {
                    variables = JSON.parse(qData.vars || '{}');
                } catch (e) {
                    console.error("Batch run: Invalid variables JSON", e);
                }

                const res = await fetch(dbApiUrl, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        query: qData.code,
                        variables
                    })
                });

                const data = await res.json();
                if (data.errors) {
                    status = 'error';
                } else {
                    status = 'success';
                    // Run tests in batch if test code exists for this specific query
                    const queryTests = qData.tests || "";
                    if (queryTests.trim()) {
                        const results = runTestingEngine(data, queryTests, true);
                        testStats = {
                            passed: results.filter(r => r.status === 'pass').length,
                            total: results.length
                        };
                    }
                }
            } catch (error) {
                console.error("Batch run error:", error);
                status = 'error';
            }

            const endTime = performance.now();
            const duration = Math.round(endTime - startTime);

            setBatchResults(prev => prev.map((res, idx) =>
                idx === i ? { ...res, status, time: duration, testStats } : res
            ));
        }
        setIsBatchRunning(false);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-6rem)] animate-in fade-in duration-500 overflow-hidden pb-8">
            <div className="space-y-1 mb-6">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-100">GraphQL Runner</h2>
                <p className="text-zinc-500 text-sm">Execute and manage your GraphQL queries with real-time feedback.</p>
            </div>
            {/* Tabs Header */}
            <div className="flex items-center justify-between mb-4 shrink-0 px-1">
                <div className="flex gap-1 bg-zinc-900 p-1.5 rounded-xl border border-zinc-800">
                    <button
                        onClick={() => setActiveTab('individual')}
                        className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'individual' ? 'bg-indigo-500 text-zinc-100 shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Individual Execution
                    </button>
                    <button
                        onClick={() => setActiveTab('batch')}
                        className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'batch' ? 'bg-indigo-500 text-zinc-100 shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        Batch Runner
                    </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800">
                    <Clock size={12} /> Last sync: {new Date().toLocaleTimeString()}
                </div>
            </div>

            {activeTab === 'individual' ? (
                <div className="grid grid-cols-[280px_1fr_400px] gap-4 flex-1 min-h-0">
                    {/* Explorer Column */}
                    <div className="glass-darker border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4 overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Explorer</span>
                            <Plus size={14} className="text-zinc-600 cursor-pointer hover:text-zinc-100" onClick={() => {
                                setIsAddQueryModalOpen(true);
                                fetchSchema();
                            }} />
                        </div>
                        <div className="overflow-auto pr-2 space-y-1 custom-scrollbar flex-1">
                            {isExplorerLoading ? (
                                <div className="h-full flex items-center justify-center py-10 opacity-50">
                                    <Loader2 size={24} className="animate-spin text-zinc-600" />
                                </div>
                            ) : explorer.length === 0 ? (
                                <div className="p-4 text-center text-zinc-600 italic text-[10px]">
                                    No queries found
                                </div>
                            ) : (
                                explorer.map(folder => (
                                    <div key={folder.id} className="space-y-1">
                                        <button
                                            className="flex items-center gap-2 w-full p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 group transition-colors"
                                            onClick={() => {
                                                const newSet = new Set(expandedFolders.current);
                                                if (newSet.has(folder.id)) newSet.delete(folder.id);
                                                else newSet.add(folder.id);
                                                expandedFolders.current = newSet;
                                                // Force re-render
                                                setActiveQuery(prev => ({ ...prev }));
                                            }}
                                        >
                                            <ChevronDown size={14} className={expandedFolders.current.has(folder.id) ? '' : '-rotate-90'} />
                                            <Folder size={14} className="text-indigo-400/70" />
                                            <span className="text-xs font-medium group-hover:text-zinc-200">{folder.name}</span>
                                        </button>
                                        {expandedFolders.current.has(folder.id) && (
                                            <div className="ml-6 space-y-0.5 border-l border-zinc-800 pl-2">
                                                {folder.children.map(query => (
                                                    <button
                                                        key={query.id}
                                                        onClick={() => handleLoadQuery(query)}
                                                        className={`flex items-center gap-2 w-full p-2 rounded-lg text-left transition-all ${activeQuery?.id === query.id ? 'bg-zinc-800 border border-zinc-800' : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 border border-transparent'}`}
                                                    >
                                                        <FileText size={12} className={query.typeQuery === 'Mutation' ? 'text-violet-500/90' : 'text-indigo-400/90'} />
                                                        <span className={`text-[11px] truncate font-medium ${activeQuery?.id === query.id ? 'text-zinc-100' : query.typeQuery === 'Mutation' ? 'text-amber-200/60' : 'text-blue-200/60'}`}>
                                                            {query.name}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Editor Column */}
                    <div className="flex flex-col gap-0 min-h-0 bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                        <div
                            className="flex flex-col overflow-hidden"
                            style={{ height: editorHeight }}
                        >
                            <div className="p-3 border-b border-zinc-800 bg-zinc-800 flex items-center justify-between shrink-0">
                                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2 italic">
                                    <Terminal size={12} /> Query Editor
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => {
                                            setQueryCode('');
                                            setActiveQuery(null);
                                        }}
                                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-rose-400 transition-colors"
                                        title="Clear Editor"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSaveForm({ name: '', folder: '', orderId: 1, typeQuery: 'query' });
                                            setIsSaveModalOpen(true);
                                        }}
                                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-indigo-400 transition-colors"
                                        title="Save New Query"
                                    >
                                        <Plus size={16} />
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (activeQuery) {
                                                setSaveForm({
                                                    name: activeQuery.name,
                                                    folder: explorer.find(f => f.children.some(c => c.id === activeQuery.id))?.name || '',
                                                    orderId: activeQuery.orderId || 1,
                                                    typeQuery: activeQuery.typeQuery || 'query'
                                                });
                                                setIsUpdateModalOpen(true);
                                            } else {
                                                setSaveForm({ name: '', folder: '', orderId: 1, typeQuery: 'query' });
                                                setIsSaveModalOpen(true);
                                            }
                                        }}
                                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-emerald-400 transition-colors"
                                        title="Update Query"
                                    >
                                        <SaveIcon size={16} />
                                    </button>
                                    <button
                                        onClick={handleRun}
                                        disabled={isExecuting}
                                        className="bg-emerald-600 hover:bg-emerald-500 text-zinc-100 px-4 py-1 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                                    >
                                        {isExecuting ? <Loader2 size={14} className="animate-spin" /> : <PlayIcon size={14} fill="currentColor" />}
                                        Run
                                    </button>
                                </div>
                            </div>
                            <ModernCodeEditor
                                value={queryCode}
                                onChange={(e) => setQueryCode(e.target.value)}
                                placeholder="# Write your query here..."
                                language="graphql"
                            />
                        </div>

                        {/* Resize Splitter */}
                        <div
                            className={`h-1.5 bg-zinc-800 hover:bg-indigo-400/50 cursor-row-resize transition-colors items-center justify-center group ${isResizing ? 'bg-blue-500/50' : ''}`}
                            onMouseDown={() => setIsResizing(true)}
                        >
                            <div className="w-8 h-0.5 bg-zinc-800 group-hover:bg-blue-400 rounded-full transition-colors" />
                        </div>

                        <div className="flex-1 flex flex-col overflow-hidden">
                            <div className="p-2 border-b border-zinc-800 bg-zinc-800 shrink-0 flex items-center gap-4">
                                <button
                                    onClick={() => setActiveEditorTab('variables')}
                                    className={`text-[10px] uppercase font-black tracking-widest ml-2 transition-colors ${activeEditorTab === 'variables' ? 'text-zinc-200' : 'text-zinc-600 hover:text-zinc-400'}`}
                                >
                                    Variables
                                </button>
                                <button
                                    onClick={() => setActiveEditorTab('tests')}
                                    className={`text-[10px] uppercase font-black tracking-widest transition-colors ${activeEditorTab === 'tests' ? 'text-zinc-200' : 'text-zinc-600 hover:text-zinc-400'}`}
                                >
                                    Tests
                                </button>
                                <div className="flex-1" />
                                {activeEditorTab === 'variables' ? (
                                    <button
                                        onClick={() => setVariablesCode('{ }')}
                                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-rose-400 transition-colors mr-1"
                                        title="Clear Variables"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setTestCode('')}
                                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-rose-400 transition-colors mr-1"
                                        title="Clear Tests"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                            {activeEditorTab === 'variables' ? (
                                <ModernCodeEditor
                                    value={variablesCode}
                                    onChange={(e) => setVariablesCode(e.target.value)}
                                    placeholder='{ "id": 1 }'
                                    language="javascript"
                                />
                            ) : (
                                <ModernCodeEditor
                                    value={testCode}
                                    onChange={(e) => setTestCode(e.target.value)}
                                    language="javascript"
                                    placeholder='// Write tests here...
test("Status is 200", () => {
  if(response.status !== 200) throw new Error("Expected 200");
});'
                                />
                            )}
                        </div>
                    </div>

                    {/* Response Column */}
                    <div className="glass-darker border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
                        <div className="p-3 border-b border-zinc-800 bg-emerald-500/5 flex items-center gap-4">
                            <button
                                onClick={() => setActiveResultTab('response')}
                                className={`text-[10px] uppercase font-black tracking-widest transition-colors ${activeResultTab === 'response' ? 'text-emerald-500' : 'text-zinc-600 hover:text-zinc-400'}`}
                            >
                                Response
                            </button>
                            <button
                                onClick={() => setActiveResultTab('results')}
                                className={`text-[10px] uppercase font-black tracking-widest transition-colors flex items-center gap-1.5 ${activeResultTab === 'results' ? 'text-emerald-500' : 'text-zinc-600 hover:text-zinc-400'}`}
                            >
                                Test Results
                                {testResults.length > 0 && (
                                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] ${testResults.every(r => r.status === 'pass') ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'
                                        }`}>
                                        ({testResults.filter(r => r.status === 'pass').length}/{testResults.length})
                                    </span>
                                )}
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto bg-[#0c0c0e]">
                            {activeResultTab === 'response' ? (
                                <div className="p-6">
                                    {responseJson ? (
                                        <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed animate-in fade-in duration-300">
                                            {JSON.stringify(responseJson, null, 2)}
                                        </pre>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-zinc-600 italic gap-3 opacity-50">
                                            <Database size={40} className="stroke-1" />
                                            <span className="text-xs tracking-wider font-light">Execute a query to see results</span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-4 space-y-2">
                                    {testResults.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-20 text-zinc-600 italic gap-3 opacity-50">
                                            <Activity size={32} className="stroke-1" />
                                            <span className="text-[10px]">No tests executed</span>
                                        </div>
                                    ) : (
                                        testResults.map((res, idx) => (
                                            <div key={idx} className={`p-3 rounded-lg border flex items-start gap-3 animate-in slide-in-from-right-2 duration-300 delay-${idx * 50} ${res.status === 'pass' ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-rose-500/5 border-rose-500/10'
                                                }`}>
                                                {res.status === 'pass' ? (
                                                    <div className="bg-emerald-500/20 p-1 rounded-md shrink-0">
                                                        <Check size={14} className="text-emerald-500" />
                                                    </div>
                                                ) : res.status === 'error' ? (
                                                    <div className="bg-amber-500/20 p-1 rounded-md shrink-0">
                                                        <AlertOctagon size={14} className="text-amber-500" />
                                                    </div>
                                                ) : (
                                                    <div className="bg-rose-500/20 p-1 rounded-md shrink-0">
                                                        <X size={14} className="text-rose-500" />
                                                    </div>
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <div className={`text-xs font-bold leading-none ${res.status === 'pass' ? 'text-emerald-400' : res.status === 'error' ? 'text-violet-500' : 'text-rose-400'
                                                        }`}>
                                                        {res.name}
                                                    </div>
                                                    {res.message && (
                                                        <div className="text-[10px] text-zinc-500 mt-1 font-mono break-words leading-tight">
                                                            {res.message}
                                                        </div>
                                                    )}
                                                </div>
                                                {res.status === 'error' && (
                                                    <Badge variant="error" className="text-[8px] uppercase tracking-tighter py-0 px-1 font-black">Syntax Error</Badge>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                /* Batch Runner View */
                <div className="flex gap-4 flex-1 min-h-0">
                    <div className="w-[300px] glass-darker border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4 overflow-hidden">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Collection</span>
                            <div className="flex items-center gap-2">
                                <button className="text-[10px] font-bold text-indigo-400 hover:underline" onClick={() => {
                                    const allIds = explorer.flatMap(f => f.children.map(q => q.id));
                                    setSelectedItems(new Set(allIds));
                                }}>All</button>
                                <span className="text-zinc-800">|</span>
                                <button className="text-[10px] font-bold text-zinc-600 hover:text-zinc-400" onClick={() => setSelectedItems(new Set())}>None</button>
                            </div>
                        </div>
                        <div className="overflow-auto space-y-1">
                            {explorer.map(folder => (
                                <div key={folder.id} className="space-y-1">
                                    <div className="flex items-center gap-2 p-1.5 text-zinc-400 group/folder hover:bg-zinc-800 rounded-lg transition-all cursor-pointer" onClick={() => toggleFolderExpansion(folder.id)}>
                                        <div className={`transition-transform duration-200 ${!expandedFoldersState.has(folder.id) ? '-rotate-90' : ''}`}>
                                            <ChevronDown size={14} className="text-zinc-600" />
                                        </div>
                                        <Folder size={14} className="text-indigo-400/70" />
                                        <div
                                            className={`w-4 h-4 rounded border transition-colors flex items-center justify-center cursor-pointer ${folder.children.every(q => selectedItems.has(q.id))
                                                ? 'bg-indigo-500 border-blue-600'
                                                : folder.children.some(q => selectedItems.has(q.id))
                                                    ? 'border-indigo-500 bg-blue-500/20'
                                                    : 'border-zinc-800'
                                                }`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleFolderSelection(folder);
                                            }}
                                        >
                                            {folder.children.every(q => selectedItems.has(q.id)) ? (
                                                <Check size={10} className="text-zinc-100" />
                                            ) : folder.children.some(q => selectedItems.has(q.id)) ? (
                                                <div className="w-1.5 h-0.5 bg-blue-400 rounded-full" />
                                            ) : null}
                                        </div>
                                        <span className="text-xs font-bold pointer-events-none">{folder.name}</span>
                                    </div>
                                    {expandedFoldersState.has(folder.id) && (
                                        <div className="ml-4 space-y-0.5 animate-in slide-in-from-top-1 duration-200">
                                            {folder.children.map(query => (
                                                <div
                                                    key={query.id}
                                                    className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-zinc-800 transition-all cursor-pointer group"
                                                    onClick={() => toggleSelection(query.id)}
                                                >
                                                    <div className={`w-4 h-4 rounded border transition-colors flex items-center justify-center ${selectedItems.has(query.id) ? 'bg-indigo-500 border-blue-600' : 'border-zinc-800'}`}>
                                                        {selectedItems.has(query.id) && <Check size={10} className="text-zinc-100" />}
                                                    </div>
                                                    <span className={`text-[11px] font-medium transition-colors ${selectedItems.has(query.id) ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'}`}>{query.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 glass-darker border border-zinc-800 rounded-2xl p-6 flex flex-col gap-6 overflow-hidden">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-zinc-100">Execution Queue</h3>
                                <p className="text-xs text-zinc-500">{selectedItems.size} queries ready for batch processing</p>
                            </div>
                            <Button
                                onClick={runBatch}
                                disabled={selectedItems.size === 0 || isBatchRunning}
                                className="h-12 px-10 rounded-xl bg-indigo-500 hover:bg-indigo-400 shadow-2xl shadow-blue-600/20 disabled:opacity-30"
                            >
                                {isBatchRunning ? <Loader2 size={18} className="animate-spin" /> : 'Execute Selected'}
                            </Button>
                        </div>

                        <div className="flex-1 overflow-auto bg-zinc-950 rounded-xl border border-zinc-800">
                            <table className="w-full text-left text-xs">
                                <thead className="sticky top-0 bg-zinc-900 border-b border-zinc-800 text-zinc-500 uppercase font-black tracking-widest text-[9px]">
                                    <tr>
                                        <th className="p-4">Query Name</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Tests Result</th>
                                        <th className="p-4">Duration</th>
                                        <th className="p-4 w-10"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {batchResults.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-12 text-center text-zinc-700 italic">No execution data available</td>
                                        </tr>
                                    ) : (
                                        batchResults.map((res) => (
                                            <tr key={res.id} className="hover:bg-zinc-800 transition-colors group">
                                                <td className="p-4 font-medium text-zinc-300">{res.name}</td>
                                                <td className="p-4">
                                                    {res.status === 'pending' ? (
                                                        <div className="flex items-center gap-2 text-zinc-600">
                                                            <Loader2 size={14} className="animate-spin" />
                                                            <span>Executing...</span>
                                                        </div>
                                                    ) : res.status === 'success' ? (
                                                        <div className="flex items-center gap-2 text-emerald-500 font-bold bg-emerald-500/10 w-fit px-2 py-0.5 rounded-full border border-emerald-500/20">
                                                            <Check size={12} strokeWidth={3} />
                                                            <span>SUCCESS</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 text-rose-500 font-bold bg-rose-500/10 w-fit px-2 py-0.5 rounded-full border border-rose-500/20">
                                                            <X size={12} strokeWidth={3} />
                                                            <span>ERROR</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    {res.testStats && (
                                                        <div className={`flex items-center gap-2 font-bold bg-zinc-800 w-fit px-3 py-1 rounded-full border ${res.testStats.total === 0 || res.testStats.passed === res.testStats.total
                                                            ? 'text-emerald-500 border-emerald-500/20'
                                                            : 'text-rose-500 border-rose-500/20'
                                                            }`}>
                                                            <Activity size={12} />
                                                            <span>{res.testStats.passed}/{res.testStats.total}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-4 font-mono text-zinc-500">{res.time ? `${res.time} ms` : '--'}</td>
                                                <td className="p-4 w-10"></td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Save Modal */}
            {isSaveModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300 p-4">
                    <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={() => setIsSaveModalOpen(false)} />
                    <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl shadow-black/50 p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-400">
                                <SaveIcon size={20} /> Save New Query
                            </h3>
                            <p className="text-xs text-zinc-500 leading-relaxed italic">Your query will be added to the selected folder in the explorer.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Query Name</label>
                                <input
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                    placeholder="e.g., Fetch All Users"
                                    value={saveForm.name}
                                    onChange={(e) => setSaveForm({ ...saveForm, name: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1 space-y-1.5">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Type</label>
                                    <select
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all appearance-none cursor-pointer"
                                        value={saveForm.typeQuery}
                                        onChange={(e) => setSaveForm({ ...saveForm, typeQuery: e.target.value })}
                                    >
                                        <option value="query">Query</option>
                                        <option value="mutation">Mutation</option>
                                    </select>
                                </div>
                                <div className="flex-1 space-y-1.5">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Order ID</label>
                                    <input
                                        type="number"
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                        placeholder="1"
                                        value={saveForm.orderId}
                                        onChange={(e) => setSaveForm({ ...saveForm, orderId: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Folder / Category</label>
                                <input
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                    placeholder="Select or type new..."
                                    list="folders"
                                    value={saveForm.folder}
                                    onChange={(e) => setSaveForm({ ...saveForm, folder: e.target.value })}
                                />
                                <datalist id="folders">
                                    {explorer.map(f => (
                                        <option key={f.id} value={f.name} />
                                    ))}
                                </datalist>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button variant="secondary" className="flex-1 justify-center py-3" onClick={() => setIsSaveModalOpen(false)}>Cancel</Button>
                            <Button className="flex-1 justify-center py-3 bg-indigo-500 hover:bg-indigo-400 shadow-xl shadow-indigo-500/20" onClick={handleSave}>Save Query</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Update Modal */}
            {isUpdateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300 p-4">
                    <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={() => setIsUpdateModalOpen(false)} />
                    <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl shadow-black/50 p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-emerald-400">
                                <SaveIcon size={20} /> Update Query
                            </h3>
                            <p className="text-xs text-zinc-500 leading-relaxed italic">Changes will be overwritten for the existing query.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Query Name</label>
                                <input
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                    placeholder="e.g., Fetch All Users"
                                    value={saveForm.name}
                                    onChange={(e) => setSaveForm({ ...saveForm, name: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1 space-y-1.5">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Type</label>
                                    <select
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all appearance-none cursor-pointer"
                                        value={saveForm.typeQuery}
                                        onChange={(e) => setSaveForm({ ...saveForm, typeQuery: e.target.value })}
                                    >
                                        <option value="query">Query</option>
                                        <option value="mutation">Mutation</option>
                                    </select>
                                </div>
                                <div className="flex-1 space-y-1.5">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Order ID</label>
                                    <input
                                        type="number"
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                        placeholder="1"
                                        value={saveForm.orderId}
                                        onChange={(e) => setSaveForm({ ...saveForm, orderId: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 ml-1">Folder / Category</label>
                                <input
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500/50 outline-none transition-all"
                                    placeholder="Select or type new..."
                                    list="folders"
                                    value={saveForm.folder}
                                    onChange={(e) => setSaveForm({ ...saveForm, folder: e.target.value })}
                                />
                                <datalist id="folders">
                                    {explorer.map(f => (
                                        <option key={f.id} value={f.name} />
                                    ))}
                                </datalist>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button variant="secondary" className="flex-1 justify-center py-3" onClick={() => setIsUpdateModalOpen(false)}>Cancel</Button>
                            <Button className="flex-1 justify-center py-3 bg-emerald-600 hover:bg-emerald-500 shadow-xl shadow-emerald-500/20" onClick={handleUpdate}>Update Query</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Query Modal */}
            {isAddQueryModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300 p-6">
                    <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={() => setIsAddQueryModalOpen(false)} />
                    <div className="relative w-[420px] h-[55vh] flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl shadow-black/50 overflow-hidden animate-in zoom-in-75 duration-300 ease-out">
                        {/* Schema Explorer */}
                        <div className="w-full h-full flex flex-col bg-zinc-950">
                            <div className="flex flex-col p-4 border-b border-zinc-800 gap-4 shrink-0">
                                <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                                    <Plus size={18} className="text-indigo-400" /> Add Execution
                                </h3>
                                <div className="flex gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                                    <button
                                        onClick={() => setAddModalTab('query')}
                                        className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${addModalTab === 'query' ? 'bg-indigo-500 text-zinc-100 shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    >
                                        Query
                                    </button>
                                    <button
                                        onClick={() => setAddModalTab('mutation')}
                                        className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${addModalTab === 'mutation' ? 'bg-violet-600 text-zinc-100 shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    >
                                        Mutation
                                    </button>
                                </div>
                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                                    <input
                                        type="text"
                                        placeholder="Search query"
                                        value={addModalSearch}
                                        onChange={(e) => setAddModalSearch(e.target.value)}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs focus:border-indigo-500/50 outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto p-2 space-y-1 custom-scrollbar">
                                {isSchemaLoading ? (
                                    <div className="h-full flex items-center justify-center opacity-50">
                                        <Loader2 size={24} className="animate-spin text-zinc-600" />
                                    </div>
                                ) : (
                                    (addModalTab === 'query' ? schemaFields.queries : schemaFields.mutations)
                                        .filter(f => f.name.toLowerCase().includes(addModalSearch.toLowerCase()))
                                        .map(field => (
                                            <button
                                                key={field.name}
                                                onClick={() => {
                                                    const isMutation = addModalTab === 'mutation';
                                                    const { queryCode, variablesCode } = generateQueryString(field.name, isMutation, schemaFields);
                                                    setQueryCode(queryCode);
                                                    setVariablesCode(variablesCode);
                                                    setActiveQuery(null);
                                                    setIsAddQueryModalOpen(false);
                                                }}
                                                className={`w-full text-left p-2 rounded-lg hover:bg-zinc-800 transition-colors group flex items-start gap-2 ${queryCode.includes(field.name) ? 'bg-zinc-800' : ''}`}
                                            >
                                                <FileText size={14} className={`shrink-0 mt-0.5 ${addModalTab === 'query' ? 'text-indigo-400/70' : 'text-violet-500/70'}`} />
                                                <div className="min-w-0">
                                                    <div className="text-xs font-mono text-zinc-300 truncate">{field.name}</div>
                                                    {field.description && <div className="text-[10px] text-zinc-500 truncate" title={field.description}>{field.description}</div>}
                                                </div>
                                            </button>
                                        ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


// --- App Layout ---

const NavItem = ({ icon: Icon, label, active, onClick, disabled, comingSoon }) => (
    <div className="relative group flex items-center">
        <button
            onClick={onClick}
            disabled={disabled}
            className={`p-2.5 rounded-xl transition-all duration-300 ${disabled ? 'text-zinc-700/50 cursor-not-allowed' : active ? 'bg-indigo-500/10 text-indigo-400' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`}
        >
            <Icon size={20} />
        </button>

        {/* Tooltip */}
        <div className="absolute left-14 px-2 py-1 rounded bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
            {label} {comingSoon && <span className="text-zinc-500 ml-1">(Coming Soon)</span>}
            {/* Arrow */}
            <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-zinc-800 border-l border-b border-zinc-800 rotate-45" />
        </div>
    </div>
);

const App = () => {
    const [activePage, setActivePage] = useState('home');
    const [showIntegrationSubmenu, setShowIntegrationSubmenu] = useState(false);
    const contentRef = useRef(null);

    useEffect(() => {
        if (contentRef.current) {
            contentRef.current.scrollTop = 0;
        }
    }, [activePage]);

    return (
        <div className="flex h-screen overflow-hidden text-zinc-200">
            {/* Sidebar */}
            <div className="w-16 flex flex-col items-center py-6 gap-6 border-r border-zinc-800 bg-background/80 backdrop-blur-xl z-20">
                <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                    <Layers className="text-zinc-100" size={20} strokeWidth={2.5} />
                </div>

                <nav className="flex flex-col gap-6">
                    <NavItem
                        icon={HomeIcon}
                        label="Home"
                        active={activePage === 'home'}
                        onClick={() => {
                            setActivePage('home');
                            setShowIntegrationSubmenu(false);
                        }}
                    />
                    <NavItem
                        icon={Activity}
                        label="API Dashboard"
                        active={activePage === 'dashboard'}
                        onClick={() => {
                            setActivePage('dashboard');
                            setShowIntegrationSubmenu(false);
                        }}
                    />

                    <div className="flex flex-col gap-2 items-center">
                        <NavItem
                            icon={Box}
                            label="Integrations"
                            active={activePage === 'stripe' || activePage === 'sendgrid' || activePage === 'twilio'}
                            onClick={() => setShowIntegrationSubmenu(!showIntegrationSubmenu)}
                        />

                        {showIntegrationSubmenu && (
                            <div className="flex flex-col gap-2 p-1 bg-zinc-900 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                                <NavItem
                                    icon={CreditCard}
                                    label="Stripe"
                                    active={activePage === 'stripe'}
                                    onClick={() => {
                                        setActivePage('stripe');
                                        setShowIntegrationSubmenu(false);
                                    }}
                                />
                                <NavItem
                                    icon={Mail}
                                    label="SendGrid"
                                    active={activePage === 'sendgrid'}
                                    onClick={() => {
                                        setActivePage('sendgrid');
                                        setShowIntegrationSubmenu(false);
                                    }}
                                />
                                <NavItem
                                    icon={MessageSquare}
                                    label="Twilio"
                                    active={activePage === 'twilio'}
                                    onClick={() => {
                                        setActivePage('twilio');
                                        setShowIntegrationSubmenu(false);
                                    }}
                                />
                            </div>
                        )}

                        <div className="my-2 h-px bg-zinc-800 w-full" />

                        <NavItem
                            icon={Database}
                            label="Relational Data Hub"
                            active={activePage === 'relational-hub'}
                            onClick={() => {
                                setActivePage('relational-hub');
                                setShowIntegrationSubmenu(false);
                            }}
                        />

                        <NavItem
                            icon={Beaker}
                            label="Visual Data Lab"
                            active={activePage === 'visual-lab'}
                            onClick={() => {
                                setActivePage('visual-lab');
                                setShowIntegrationSubmenu(false);
                            }}
                        />

                        <NavItem
                            icon={Terminal}
                            label="GraphQL Runner"
                            active={activePage === 'graphql-runner'}
                            onClick={() => {
                                setActivePage('graphql-runner');
                                setShowIntegrationSubmenu(false);
                            }}
                        />
                    </div>

                    <NavItem
                        icon={Database}
                        label="Database Tests"
                        disabled
                        comingSoon
                    />
                </nav>

                <div className="mt-auto flex flex-col items-center gap-6">
                    <NavItem
                        icon={Cpu}
                        label="System Metrics"
                        onClick={() => { }}
                    />
                    <div className="relative group flex items-center">
                        <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-800 flex items-center justify-center text-xs font-bold cursor-pointer hover:bg-zinc-800 transition-colors shadow-lg">
                            MS
                        </div>
                        <div className="absolute left-14 px-2 py-1 rounded bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                            User Profile
                            <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-zinc-800 border-l border-b border-zinc-800 rotate-45" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <main ref={contentRef} className="flex-1 overflow-auto relative bg-[#0a0a0c]">
                {/* Subtle radial gradients for background texture */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

                <div className="p-8 max-w-[1600px] mx-auto min-h-full">
                    {activePage === 'home' ? <HomePage /> :
                        activePage === 'stripe' ? <StripePage /> :
                            activePage === 'sendgrid' ? <SendGridPage /> :
                                activePage === 'twilio' ? <TwilioPage /> :
                                    activePage === 'visual-lab' ? <VisualDataLabPage /> :
                                        activePage === 'relational-hub' ? <RelationalDataHubPage /> :
                                            activePage === 'graphql-runner' ? <GraphQLRunnerPage /> :
                                                <APIDashboard />}
                </div>
            </main>
        </div>
    );
};

export default App;
