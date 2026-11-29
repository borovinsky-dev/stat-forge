
import { useEffect, useState } from "react";
import {
    Server,
    Database,
    Zap,
    Monitor,
    LayoutDashboard,
    Settings,
    Users,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { LogoSmall } from "../LogoSmall/LogoSmall";
import { checkFrontendServer, getBackendHealth, type ServiceStatus } from "../../services/health";

import "./Sidebar.css";

interface SidebarProps {
    collapsed: boolean;
    onCollapsedChange: (collapsed: boolean) => void;
}

export function Sidebar({
    collapsed,
    onCollapsedChange,
}: SidebarProps) {
    const [serviceStatus, setServiceStatus] = useState({
        api: "checking" as ServiceStatus,
        database: "checking" as ServiceStatus,
        redis: "checking" as ServiceStatus,
        frontend: "checking" as ServiceStatus,
    });

    useEffect(() => {
        const controller = new AbortController();

        async function refreshStatus() {
            const [backendResult, frontendResult] = await Promise.allSettled([
                getBackendHealth(controller.signal),
                checkFrontendServer(controller.signal),
            ]);
            if (controller.signal.aborted) return;

            setServiceStatus({
                api: backendResult.status === "fulfilled" ? "online" : "offline",
                database: backendResult.status === "fulfilled"
                    ? backendResult.value.database
                    : "unknown",
                redis: backendResult.status === "fulfilled"
                    ? backendResult.value.redis
                    : "unknown",
                frontend: frontendResult.status === "fulfilled" ? "online" : "offline",
            });
        }

        queueMicrotask(() => {
            if (controller.signal.aborted) return;
            void refreshStatus();
        });
        const interval = window.setInterval(() => void refreshStatus(), 15_000);

        return () => {
            controller.abort();
            window.clearInterval(interval);
        };
    }, []);

    const overallStatus = Object.values(serviceStatus).every((status) => status === "online")
        ? "online"
        : Object.values(serviceStatus).some((status) => status === "offline")
            ? "offline"
            : "checking";
    const frontendLabel = "Frontend";

    const navigation = [
        {
            label: "WORKSPACE",
            items: [
                {
                    name: "Dashboard",
                    path: "/dashboard",
                    icon: LayoutDashboard,
                },
                {
                    name: "Players",
                    path: "/players",
                    icon: Users,
                },
            ],
        },
        {
            label: "SYSTEM",
            items: [
                {
                    name: "Settings",
                    path: "/settings",
                    icon: Settings,
                },
            ],
        },
    ];

    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
            <div className="sidebar-header">
                <div className="sidebar-brand">
                    <LogoSmall />

                    {!collapsed && (
                        <span className="sidebar-brand-name">
                            STAT FORGE
                        </span>
                    )}
                </div>

                <button
                    className="sidebar-collapse-button"
                    onClick={() => onCollapsedChange(!collapsed)}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? (
                        <PanelLeftOpen size={18} />
                    ) : (
                        <PanelLeftClose size={18} />
                    )}
                </button>
            </div>

            <nav className="sidebar-navigation">
                {navigation.map((group) => (
                    <div className="sidebar-group" key={group.label}>
                        {!collapsed && (
                            <span className="sidebar-group-label">
                                {group.label}
                            </span>
                        )}

                        <div className="sidebar-items">
                            {group.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        to={item.path}
                                        key={item.name}
                                        end={item.path === "/dashboard"}
                                        className={({ isActive }) =>
                                            `sidebar-item ${isActive ? "active" : ""}`
                                        }
                                        title={collapsed ? item.name : undefined}
                                    >
                                        <Icon size={19} />

                                        {!collapsed && (
                                            <span>{item.name}</span>
                                        )}
                                    </NavLink>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer">
                {!collapsed && (
                    <div className="sidebar-footer-heading">
                        <span>SYSTEM STATUS</span>

                        <span className={`sidebar-status-overall status-${overallStatus}`}>
                            {overallStatus === "online" ? "Operational" : overallStatus === "offline" ? "Issues" : "Checking"}
                        </span>
                    </div>
                )}

                <div className="sidebar-status-list">
                    <div className={`sidebar-status-item status-${serviceStatus.api}`} title={`FastAPI: ${serviceStatus.api}`}>
                        <div className="sidebar-status-label">
                            <Server size={15} />
                            {!collapsed && <span>FastAPI</span>}
                        </div>

                        {!collapsed && (
                            <span className="sidebar-status-value">
                                {serviceStatus.api === "online" ? "Online" : serviceStatus.api === "offline" ? "Offline" : "Checking"}
                            </span>
                        )}
                    </div>

                    <div className={`sidebar-status-item status-${serviceStatus.database}`} title={`PostgreSQL: ${serviceStatus.database}`}>
                        <div className="sidebar-status-label">
                            <Database size={15} />
                            {!collapsed && <span>PostgreSQL</span>}
                        </div>

                        {!collapsed && (
                            <span className="sidebar-status-value">
                                {serviceStatus.database === "online"
                                    ? "Connected"
                                    : serviceStatus.database === "offline"
                                        ? "Offline"
                                        : serviceStatus.database === "unknown"
                                            ? "Unknown"
                                            : "Checking"}
                            </span>
                        )}
                    </div>

                    <div className={`sidebar-status-item status-${serviceStatus.redis}`} title={`Redis: ${serviceStatus.redis}`}>
                        <div className="sidebar-status-label">
                            <Zap size={15} />
                            {!collapsed && <span>Redis</span>}
                        </div>

                        {!collapsed && (
                            <span className="sidebar-status-value">
                                {serviceStatus.redis === "online"
                                    ? "Connected"
                                    : serviceStatus.redis === "offline"
                                        ? "Offline"
                                        : serviceStatus.redis === "unknown"
                                            ? "Unknown"
                                            : "Checking"}
                            </span>
                        )}
                    </div>

                    <div className={`sidebar-status-item status-${serviceStatus.frontend}`} title={`${frontendLabel}: ${serviceStatus.frontend}`}>
                        <div className="sidebar-status-label">
                            <Monitor size={15} />
                            {!collapsed && <span>{frontendLabel}</span>}
                        </div>

                        {!collapsed && (
                            <span className="sidebar-status-value">
                                {serviceStatus.frontend === "online" ? "Running" : serviceStatus.frontend === "offline" ? "Offline" : "Checking"}
                            </span>
                        )}
                    </div>
                </div>

                {!collapsed && (
                    <div className="sidebar-footer-meta">
                        <span>Application</span>
                        <span>v0.1.0</span>
                    </div>
                )}
            </div>
        </aside>
    );
}
