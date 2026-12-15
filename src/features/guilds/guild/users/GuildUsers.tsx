import {AddButton} from '../../../../components/Button/AddButton';
import {voidFunction} from '../../../../hooks/slotbotServerClient';
import {useGetGuildUsers} from '../useGetGuild';
import {MRT_ColumnDef, MRT_Row} from 'mantine-react-table-open';
import {UserInGuildDto} from '../../guildTypes';
import {JSX, lazy, ReactNode, Suspense, useCallback, useEffect, useMemo, useRef} from 'react';
import {useLanguage} from '../../../../contexts/language/Language';
import {MRTable} from '../../../../components/Table/MRTable';
import {GuildUserCell} from './GuildUser';
import {GuildUserRole} from './GuildUserRole';
import {useGuildPage} from '../../../../contexts/guild/GuildPageContext';

export type TableCellProps = {
	renderedCellValue: ReactNode;
	row: MRT_Row<UserInGuildDto>;
};

const GuildUserActions = lazy(() => import('./actions/GuildUserActions'));

export function GuildUsers(): JSX.Element {
	const {guildId, isAdmin} = useGuildPage();
	const {data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetching} = useGetGuildUsers(guildId);
	const {t} = useLanguage();

	const columns: MRT_ColumnDef<UserInGuildDto>[] = useMemo(() => {
		const columnsDef: MRT_ColumnDef<UserInGuildDto>[] = [
			{
				header: t('user.name'),
				Cell: GuildUserCell,
			},
			{
				header: t('user.role'),
				Cell: GuildUserRole,
			},
		];
		if (isAdmin) {
			columnsDef.push({
				id: 'guild-user-action',
				header: '',
				Cell: (cellProps: TableCellProps) => (
					<Suspense fallback={<></>}>
						<GuildUserActions {...cellProps} />
					</Suspense>
				),
			});
		}
		return columnsDef;
	}, [isAdmin]);

	const flatData = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);

	const fetchMoreOnBottomReached = useCallback(
		(containerRefElement: HTMLDivElement | null) => {
			if (containerRefElement) {
				const {scrollHeight, scrollTop, clientHeight} = containerRefElement;
				//If there is more data, load it as soon as the user scrolls closer than 200px to the bottom of the table
				if (scrollHeight - scrollTop - clientHeight < 200 && !isFetching && hasNextPage) {
					void fetchNextPage();
				}
			}
		},
		[fetchNextPage, isFetching, hasNextPage]
	);

	const tableContainerRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		fetchMoreOnBottomReached(tableContainerRef.current);
	}, [fetchMoreOnBottomReached]); //Initial load

	return (
		<>
			{/*oxlint-disable-next-line no-constant-binary-expression TODO Allow member addition via web interface*/}
			{isAdmin && //NOSONAR typescript:S6638 see above
				false && ( //NOSONAR typescript:S6638 see above
					<AddButton label={'guild.user.add'} mb={'sm'} onClick={voidFunction} disabled />
				)}

			<MRTable
				columns={columns}
				data={flatData}
				localization={{noRecordsToDisplay: t('guild.users.none')}}
				mantineTableContainerProps={{
					ref: tableContainerRef,
					style: {maxHeight: '550px'},
					onScroll: (event) => fetchMoreOnBottomReached(event.target as HTMLDivElement),
				}}
				state={{showProgressBars: isFetching, showSkeletons: isFetching && !isFetchingNextPage}}
			/>
		</>
	);
}
