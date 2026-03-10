import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User, UserRole } from '../types';
import { StorageService } from '../services/storage';

interface AuthContextType {
    user: User | null;
    login: (id: string, name: string, role: UserRole) => void;
    logout: () => void;
    updateUser: (updates: Partial<User>) => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        // Check local storage for existing session
        const storedUser = StorageService.getCurrentUser();
        if (storedUser) {
            setUser(storedUser);
        }
    }, []);

    const login = (id: string, name: string, role: UserRole) => {
        // Check if user exists in "DB", if not create new
        let existingUser = StorageService.getUser(id);

        if (!existingUser) {
            // Create new user if not found (dummy logic as requested)
            existingUser = { id, name, role };
            StorageService.saveUser(existingUser);
        } else {
            // Ensure we update the role if they logged in with a different role on same ID (unlikely but good for dev)
            // Actually strictly speaking, we should probably stick to what's saved, but for dev flexibility:
            if (existingUser.role !== role) {
                existingUser.role = role;
                StorageService.saveUser(existingUser);
            }
        }

        setUser(existingUser);
        StorageService.setCurrentUser(existingUser);
    };

    const logout = () => {
        setUser(null);
        StorageService.clearSession();
    };

    const updateUser = (updates: Partial<User>) => {
        if (!user) return;
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        StorageService.saveUser(updatedUser);
        StorageService.setCurrentUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
