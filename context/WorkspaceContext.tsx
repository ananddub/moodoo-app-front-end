"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { WorkspaceResponse, CreateWorkspaceRequest } from "@/types/api";
import { workspaceService } from "@/services/workspace";
import { useAuth } from "./AuthContext";

interface WorkspaceContextType {
    workspaces: WorkspaceResponse[];
    currentWorkspace: WorkspaceResponse | null;
    isLoading: boolean;
    refreshWorkspaces: () => Promise<void>;
    setCurrentWorkspace: (workspace: WorkspaceResponse) => Promise<void>;
    createWorkspace: (data: CreateWorkspaceRequest) => Promise<boolean>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
    const { user, isLoading: isAuthLoading } = useAuth();
    const [workspaces, setWorkspaces] = useState<WorkspaceResponse[]>([]);
    const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            refreshWorkspaces();
        } else if (!isAuthLoading) {
            setWorkspaces([]);
            setCurrentWorkspace(null);
            setIsLoading(false);
        }
    }, [user, isAuthLoading]);

    const refreshWorkspaces = async () => {
        setIsLoading(true);
        try {
            const response = await workspaceService.listWorkspaces();
            if (response.successfully && response.data) {
                setWorkspaces(response.data);
                if (!currentWorkspace && response.data.length > 0) {
                    await handleSetCurrentWorkspace(response.data[0]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch workspaces", error);
        } finally {
            setIsLoading(false);
        }
    };

    const createWorkspace = async (data: CreateWorkspaceRequest): Promise<boolean> => {
        const response = await workspaceService.createWorkspace(data);
        if (response.successfully && response.data) {
            await refreshWorkspaces();
            return true;
        }
        return false;
    };

    const handleSetCurrentWorkspace = async (workspace: WorkspaceResponse) => {
        setCurrentWorkspace(workspace);
        if (workspace.id) {
            try {
                const res = await workspaceService.getWorkspace(workspace.id);
                if (res.successfully && res.data) {
                    setCurrentWorkspace(res.data);
                }
            } catch (error) {
                console.error("Failed to fetch full workspace details", error);
            }
        }
    };

    return (
        <WorkspaceContext.Provider value={{ workspaces, currentWorkspace, isLoading, refreshWorkspaces, setCurrentWorkspace: handleSetCurrentWorkspace, createWorkspace }}>
            {children}
        </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
    const context = useContext(WorkspaceContext);
    if (context === undefined) {
        throw new Error("useWorkspace must be used within a WorkspaceProvider");
    }
    return context;
}
