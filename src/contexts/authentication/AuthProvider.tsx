import {createContext, JSX, PropsWithChildren, useContext, useMemo} from 'react';
import {DiscordUserDto} from './authenticationTypes';
import useAuthenticationQuery from './useAuthenticationQuery';
import {getBackendUrl} from '../../utils/urlHelper';

function login() {
	globalThis.location.href = `${getBackendUrl()}/login?redirectUrl=${globalThis.location.pathname}`;
}

function logout() {
	globalThis.location.href = `${getBackendUrl()}/logout`;
}

export function AuthProvider(props: Readonly<PropsWithChildren>): JSX.Element {
	const {user} = useAuthenticationQuery();

	const value = useMemo((): AuthContextType => ({user, login, logout}), [user]);
	return <AuthContext.Provider value={value}>{props.children}</AuthContext.Provider>;
}

interface AuthContextType {
	user?: DiscordUserDto;
	login: () => void;
	logout: () => void;
}

const AuthContext = createContext<AuthContextType>(null!);

export function useAuth() {
	return useContext(AuthContext);
}
