import {useLocation} from 'react-router';
import slotbotServerClient from '../../../hooks/slotbotServerClient';
import {useQuery} from '@tanstack/react-query';
import {EventPostDto} from '../eventTypes';
import {randomId} from '@mantine/hooks';
import {showNotification} from '@mantine/notifications';
import {EventWizardLocation} from './EventWizard';
import {EventWizardFormType} from '../../../contexts/event/action/EventActionFormContext';
import {UseFormReturnType} from '@mantine/form';
import {T} from '../../../components/T';
import {useEffect, useRef} from 'react';
import {useAuth} from '../../../contexts/authentication/AuthProvider';
import {convertDtoToWizardFormEvent} from '../edit/utils';

function withFreshIds(event: EventPostDto): EventPostDto {
	return {
		...event,
		details: event.details.map((field) => ({...field, id: randomId()})),
		squadList: event.squadList.map((squad) => ({
			...squad,
			id: randomId(),
			slotList: squad.slotList.map((slot) => ({...slot, id: randomId()})),
		})),
	};
}

export function useEventCopy(form: UseFormReturnType<EventWizardFormType>) {
	const state = useLocation().state as EventWizardLocation | null;
	const copyEvent = state?.copy;
	const getEventForCopy = () =>
		slotbotServerClient.get<EventPostDto>(`/events/${copyEvent}/copy`).then((res) => withFreshIds(res.data));
	const query = useQuery({
		queryKey: ['copyEvent', copyEvent],
		queryFn: getEventForCopy,
		enabled: !!copyEvent,
		// Copy is applied to the form once
		staleTime: Infinity,
	});

	const {user} = useAuth();
	const applied = useRef(false);
	useEffect(() => {
		const data = query.data;
		if (!data || applied.current) return;
		applied.current = true;
		form.setValues(convertDtoToWizardFormEvent(user ? {...data, creator: user.name} : data));
	}, [query.data]);

	useEffect(() => {
		if (query.error) {
			showNotification({
				title: <T k={'error.notification.copying'} />,
				message: query.error.message,
				color: 'red',
				autoClose: false,
			});
		}
	}, [query.error]);

	return {isLoading: query.isLoading};
}
