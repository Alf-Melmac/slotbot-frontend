import slotbotServerClient from '../../../hooks/slotbotServerClient';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {AxiosError} from 'axios';
import {useEventPage} from '../../../contexts/event/EventPageContext';
import {EventEditDto, EventUpdateDto} from '../eventTypes';
import {errorNotification, successNotification} from '../../../utils/notificationHelper';
import {EventActionFormTypeWorkaround, useFormContext} from '../../../contexts/event/action/EventActionFormContext';
import {useEventAction} from '../../../contexts/event/action/EventActionContext';
import {usePrevious} from '@mantine/hooks';
import {useEffect} from 'react';
import {UseWatchValue} from '@mantine/form';
import {convertUtcDateTimeToLocal} from '../../../utils/dateHelper';

export function useEventTextChange(formPath: string, value: string, onSuccess?: (saved: string) => void) {
	const queryClient = useQueryClient();
	const eventId = useEventPage();
	const postTextChange = () =>
		slotbotServerClient
			.put<EventEditDto>(`/events/${eventId}/edit/text`, {
				[formPath]: value,
			})
			.then((res) => res.data);
	const {mutate} = useMutation<EventEditDto, AxiosError>({
		mutationFn: postTextChange,
		onSuccess: (response) => {
			// Posted it like that, so response is the same format
			const saved = response[formPath as keyof EventEditDto] as string;
			onSuccess?.(saved);
			successNotification(saved);
			void queryClient.invalidateQueries({queryKey: ['eventForEdit', eventId]});
		},
		onError: errorNotification,
	});

	return {mutate};
}

export function useEventUpdate(data: Partial<EventUpdateDto>, onSuccess?: (saved: EventEditDto) => void) {
	const queryClient = useQueryClient();
	const eventId = useEventPage();
	const postEventUpdate = () =>
		slotbotServerClient.put<EventEditDto>(`/events/${eventId}`, data).then((res) => res.data);
	const {mutate} = useMutation<EventEditDto, AxiosError>({
		mutationFn: postEventUpdate,
		onSuccess: (response: EventEditDto) => {
			queryClient.setQueryData(['eventForEdit', eventId], response);
			const result = {...response, dateTime: convertUtcDateTimeToLocal(response.dateTime)};
			onSuccess?.(result);
			successNotification();
		},
		onError: errorNotification,
	});

	return {mutate};
}

type SharedField = keyof EventUpdateDto & keyof EventActionFormTypeWorkaround;

/**
 * Fields whose type is identical in the update response and the form values
 */
type ChangeWatcherField = {
	[Field in SharedField]-?: EventUpdateDto[Field] extends EventActionFormTypeWorkaround[Field] ? Field : never;
}[SharedField];

/**
 * Form value type of the given field. Mantine doesn't export `FormPathValue`, so it is taken from `UseWatchValue`
 */
type FormFieldValue<Field extends ChangeWatcherField> = ReturnType<UseWatchValue<EventActionFormTypeWorkaround, Field>>;

export function useChangeWatcher<Field extends ChangeWatcherField>(field: Field) {
	const form = useFormContext();
	const {editMode} = useEventAction();

	const formValue = form.values[field];
	const {mutate} = useEventUpdate({[field]: formValue}, (result) =>
		form.setFieldValue(field, result[field] as FormFieldValue<Field>)
	);
	const previous = usePrevious(formValue);
	useEffect(() => {
		if (!editMode || previous === undefined || previous === formValue || !form.isValid(field)) return;
		mutate();
	}, [formValue]);
}
