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
    setCurrentWorkspace: (workspace: WorkspaceResponse) => void;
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
                    setCurrentWorkspace(response.data[0]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch workspaces", error);
        } finally {
            setIsLoading(false);
        }
    };

    const createWorkspace = async (data: CreateWorkspaceRequest): Promise<boolean> => {
        try {
            const response = await workspaceService.createWorkspace(data);
            if (response.successfully && response.data) {
                await refreshWorkspaces();
                // keeping logic simple, maybe set current to new one?
                return true;
            }
        } catch (error) {
            console.error("Failed to create workspace", error);
        }
        return false;
    };

    return (
        <WorkspaceContext.Provider value={{ workspaces, currentWorkspace, isLoading, refreshWorkspaces, setCurrentWorkspace, createWorkspace }}>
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
