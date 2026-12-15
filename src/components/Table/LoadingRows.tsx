import {JSX} from 'react';
import {Skeleton, Table} from '@mantine/core';

type LoadingRowsProps = {
	columns: number;
};

export function LoadingRows({columns}: Readonly<LoadingRowsProps>): JSX.Element {
	return (
		<>
			{Array.from({length: 3}, (_, i) => (
				<Table.Tr key={i}>
					{Array.from({length: columns}, (_, j) => (
						<Table.Td key={j}>
							<Skeleton height={28} />
						</Table.Td>
					))}
				</Table.Tr>
			))}
		</>
	);
}
