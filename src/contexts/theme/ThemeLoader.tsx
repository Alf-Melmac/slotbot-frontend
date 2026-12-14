import {JSX, lazy, Suspense} from 'react';
import {Guild, useGetGuild} from '../guildcontext/GuildContext';
import './themeStandard.css';

const DAATheme = lazy(() => import('./ThemeDAA'));
const TTTTheme = lazy(() => import('./ThemeTTT'));

export function ThemeLoader(): JSX.Element {
	return (
		<Suspense fallback={<></>}>
			{useGetGuild() === Guild.DAA && <DAATheme />}
			{useGetGuild() === Guild.TTT && <TTTTheme />}
		</Suspense>
	);
}
