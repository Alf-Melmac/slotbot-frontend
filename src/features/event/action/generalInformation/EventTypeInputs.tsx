import {Alert, Autocomplete, ColorInput, Grid} from '@mantine/core';
import {EventTypeDto} from '../../eventTypes';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCircleExclamation} from '@fortawesome/free-solid-svg-icons';
import {TEXT} from '../../../../utils/maxLength';
import {JSX} from 'react';
import {UseQueryResult} from '@tanstack/react-query';
import {useFormContext} from '../../../../contexts/event/action/EventActionFormContext';
import {useEventAction} from '../../../../contexts/event/action/EventActionContext';
import {useEventUpdate} from '../useEventUpdate';
import {T} from '../../../../components/T';
import {randomColor} from '../utils';
import classes from './EventTypesInputs.module.css';
import {PulsatingButton} from '../../../../components/Button/PulsatingButton';
import {convertDtoToFormEvent} from '../../edit/utils';

type EventTypeInputsProps = {
	query: UseQueryResult<EventTypeDto[], Error>;
};

export function EventTypeInputs(props: Readonly<EventTypeInputsProps>): JSX.Element {
	const {query} = props;
	const eventTypes = query.data;
	const form = useFormContext();

	const findEventType = (name: string) => eventTypes?.find((eventType) => eventType.name === name);
	const colorInputDisabled = !!findEventType(form.values.eventType.name);

	form.watch('eventType.name', ({previousValue, value}) => {
		const existingEventType = findEventType(value);
		if (existingEventType) {
			form.setFieldValue('eventType.id', existingEventType.id);
			form.setFieldValue('eventType.color', existingEventType.color);
		} else {
			// @ts-expect-error Reset the id
			form.setFieldValue('eventType.id', undefined);
			// Don't keep the color of the previously selected existing event type
			if (findEventType(previousValue)) {
				form.setFieldValue('eventType.color', randomColor());
			}
		}
	});

	const {mutate} = useEventUpdate({eventType: form.values.eventType}, (result) => {
		form.setFieldValue('eventType', result.eventType);
		// @ts-expect-error type is correct
		form.resetDirty(convertDtoToFormEvent(result));
	});

	const {editMode} = useEventAction();
	return (
		<>
			{!eventTypes && (
				<Grid.Col span={12}>
					<Alert icon={<FontAwesomeIcon icon={faCircleExclamation} />} color={'red'}>
						<T k={'event.eventType.error'} />
					</Alert>
				</Grid.Col>
			)}
			<Grid.Col span={{base: 12, [editMode ? 'sm' : 'xs']: 8}}>
				<Autocomplete
					label={<T k={'event.eventType.name'} />}
					maxLength={TEXT}
					required
					data={eventTypes?.map((type) => type.name) ?? []}
					{...form.getInputProps('eventType.name')}
				/>
			</Grid.Col>
			<Grid.Col span={editMode ? {base: 6, sm: 2} : {base: 12, xs: 4}}>
				<ColorInput
					label={<T k={'event.eventType.color'} />}
					required
					disabled={colorInputDisabled}
					{...form.getInputProps('eventType.color')}
				/>
			</Grid.Col>
			{editMode && (
				<Grid.Col span={{base: 6, sm: 2}} className={classes.editModeControls}>
					<PulsatingButton onClick={() => mutate()} disabled={!form.isDirty('eventType') || !form.isValid('eventType')}>
						<T k={'event.eventType.save'} />
					</PulsatingButton>
				</Grid.Col>
			)}
		</>
	);
}
