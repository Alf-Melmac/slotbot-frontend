import {Navigate, RouteObject} from 'react-router';
import {eventRoutes} from './features/event/EventRoutes';
import {profileRoutes} from './features/profile/ProfileRoutes';
import {adminRoutes} from './features/admin/AdminRoutes';
import {notFoundRoute} from './features/error/ErrorRoutes';
import {guildRoutes} from './features/guilds/GuildRoutes';
import {StandardPage} from './features/StandardPage';
import {JSX, lazy, Suspense} from 'react';
import {useHomeNavigation} from './features/home/useHomeNavigation';

export const routes: RouteObject[] = [
	{
		path: 'events/*',
		element: <StandardPage />,
		children: eventRoutes,
	},
	{
		path: 'profile/*',
		element: <StandardPage />,
		children: profileRoutes,
	},
	{
		path: 'guilds/*',
		element: <GuildsPageLoader />,
		children: guildRoutes,
	},
	{
		path: 'admin/*',
		element: <StandardPage />,
		children: adminRoutes,
	},
	{
		path: '403/*',
		element: <StandardPage />,
		children: [
			{
				path: '*',
				element: <NotAllowedPage />,
			},
		],
	},
	{
		path: 'session-expired/*',
		element: <StandardPage />,
		children: [
			{
				path: '*',
				element: <SessionExpiredPage />,
			},
		],
	},
	{
		path: '/',
		element: <StandardPage />,
		children: [
			{
				path: '/',
				element: <HomePage />,
			},
		],
	},
	{
		path: '*',
		element: <StandardPage />,
		children: [notFoundRoute],
	},
];

const GuildsPage = lazy(() => import('./features/guilds/GuildsPage'));

function GuildsPageLoader(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			<GuildsPage />
		</Suspense>
	);
}

const NotAllowed = lazy(() => import('./features/error/NotAllowed'));

export function NotAllowedPage(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			<NotAllowed />
		</Suspense>
	);
}

const SessionExpired = lazy(() => import('./features/error/SessionExpired'));

function SessionExpiredPage(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			<SessionExpired />
		</Suspense>
	);
}

function HomePage(): JSX.Element {
	const homeNavigation = useHomeNavigation();
	if (homeNavigation === null) {
		return <></>;
	}
	if (homeNavigation) {
		return <HomePageContent />;
	}
	return <Navigate to={'/events'} replace />;
}

const Home = lazy(() => import('./features/home/Home'));

function HomePageContent(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			<Home />
		</Suspense>
	);
}
