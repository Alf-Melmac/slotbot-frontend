import {RouteObject} from 'react-router';
import {JSX, lazy, Suspense} from 'react';

export const notFoundRoute: RouteObject = {
	path: '*',
	element: <NotFoundPage />,
};

const NotFound = lazy(() => import('./NotFound'));

export function NotFoundPage(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			<NotFound />
		</Suspense>
	);
}
