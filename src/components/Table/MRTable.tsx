import {MantineReactTable, MRT_RowData, MRT_TableOptions} from 'mantine-react-table-open';
import {PartialExcept} from '../../utils/typesHelper';
import {JSX} from 'react';

/**
 * Wrapper for {@link MantineReactTable} which tries to reproduce mantines {@link Table} default styling
 */
export function MRTable<D extends MRT_RowData>(
	props: Readonly<PartialExcept<MRT_TableOptions<D>, 'columns' | 'data'>>
): JSX.Element {
	return (
		<MantineReactTable<D>
			enablePagination={false}
			enableColumnActions={false}
			enableSorting={false}
			enableTopToolbar={false}
			enableStickyHeader
			initialState={{density: 'xs'}}
			mantinePaperProps={{withBorder: false}}
			enableBottomToolbar={props.state?.showProgressBars}
			{...props}
		/>
	);
}
