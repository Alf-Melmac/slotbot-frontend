import {isEmpty} from 'lodash-es';
import {Button} from '@mantine/core';
import {EventActionFormTypeWorkaround, useFormContext} from '../../../../contexts/event/action/EventActionFormContext';
import {T} from '../../../../components/T';
import {JSX} from 'react';

export function RenumberSlots(): JSX.Element {
	const form = useFormContext();

	return (
		<Button
			variant={'default'}
			onClick={() => {
				const formSquadList = form.values['squadList'];
				if (isEmpty(formSquadList)) return;
				let num = 1;
				form.setFieldValue(
					'squadList',
					formSquadList.map((squad) => ({
						...squad,
						slotList: squad.slotList.map((slot) => ({...slot, number: num++})),
					})) as EventActionFormTypeWorkaround['squadList']
				);
			}}
		>
			<T k={'slotlist.renumber'} />
		</Button>
	);
}
