import {JSX} from 'react';
import {Card, Skeleton, Stack} from '@mantine/core';

export function HomeBlogLoading(): JSX.Element {
	const three = Array.from({length: 3});
	return (
		<>
			{three.map((_, i) => (
				// oxlint-disable-next-line react/no-array-index-key There is nothing else for skeletons
				<Card withBorder key={i}>
					<Stack gap={'xs'}>
						{three.map((_, j) => (
							// oxlint-disable-next-line react/no-array-index-key
							<Skeleton key={j} height={20} />
						))}
					</Stack>
				</Card>
			))}
		</>
	);
}
