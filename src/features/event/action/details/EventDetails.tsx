import {Group} from '@mantine/core';
import {AddButton} from '../../../../components/Button/AddButton';
import {CounterBadge} from '../../../../components/Form/CounterBadge';
import {PulsatingButton} from '../../../../components/Button/PulsatingButton';
import {ScrollAffix} from '../../../../components/Button/ScrollAffix';
import {
	EventActionFormType,
	EventActionFormTypeWorkaround,
	useFormContext,
} from '../../../../contexts/event/action/EventActionFormContext';
import {useEventAction} from '../../../../contexts/event/action/EventActionContext';
import {useEventUpdate} from '../useEventUpdate';
import {filterFrontendIds} from '../../../../utils/formHelper';
import {randomId} from '@mantine/hooks';
import {EventDetail} from './EventDetail';
import {T} from '../../../../components/T';
import {SortableList} from '../../../../components/Form/Sortable/SortableList';
import {convertDtoToFormEvent} from '../../edit/utils';
import {JSX} from 'react';
import {EventUpdateDto} from '../../eventTypes';
import {useCharacterCountCache} from '../../../../contexts/event/action/CharacterCountCacheContext';

export const MAX_DETAILS = 22;

export function EventDetails(): JSX.Element {
	const form = useFormContext();
	const {reorderDetailsItem} = useCharacterCountCache();

	const detailsCount = form.values.details.length;

	const detailsInvalid = (): boolean => {
		return form.values.details.some((_, i) => {
			return !form.isValid(`details.${i}.title`) || !form.isValid(`details.${i}.text`);
		});
	};

	const details = filterFrontendIds<EventActionFormType['details'][number]>(
		form.values.details
	) as EventUpdateDto['details'];
	const {mutate} = useEventUpdate({details}, (result) => {
		// @ts-expect-error Details matches here
		form.setFieldValue('details', result.details);
		// @ts-expect-error type is correct
		form.resetDirty(convertDtoToFormEvent(result));
	});
	return (
		<>
			<SortableList<(typeof form.values.details)[number]>
				formPath={'details'}
				itemProps={{mt: 'sm'}}
				renderItem={(item, index) => <EventDetail item={item} index={index} key={item.id} />}
				onReorder={reorderDetailsItem}
			/>
			<Group gap={'xs'} mt={'xs'}>
				<AddButton
					label={'event.details.add'}
					onClick={() =>
						form.insertListItem('details', {
							title: '',
							text: '',
							id: randomId(),
						} as EventActionFormTypeWorkaround['details'][number])
					}
					disabled={detailsCount >= MAX_DETAILS}
				/>
				<CounterBadge currentValue={detailsCount} maxValue={MAX_DETAILS} yellowPhase />
			</Group>

			{useEventAction().editMode && (
				<Group justify={'right'}>
					<ScrollAffix show={form.isDirty('details')}>
						<PulsatingButton onClick={() => mutate()} disabled={!form.isDirty('details') || detailsInvalid()}>
							<T k={'event.details.save'} />
						</PulsatingButton>
					</ScrollAffix>
				</Group>
			)}
		</>
	);
}
