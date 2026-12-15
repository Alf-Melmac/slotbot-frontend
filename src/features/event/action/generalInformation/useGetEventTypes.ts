import slotbotServerClient from '../../../../hooks/slotbotServerClient';
import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {EventTypeDto} from '../../eventTypes';
import {useGuildContext} from '../../../../contexts/guildcontext/GuildContext';
import {useEventAction} from '../../../../contexts/event/action/EventActionContext';

export function useGetEventTypes(): UseQueryResult<EventTypeDto[], Error> {
	const {ownerGuild} = useEventAction();
	if (ownerGuild) {
		// oxlint-disable-next-line react-hooks/rules-of-hooks ownerGuild doesn't change
		return useGetEventTypeForGuild(ownerGuild);
	}
	// oxlint-disable-next-line react-hooks/rules-of-hooks see above
	const {guild} = useGuildContext();
	const getEventTypes = () =>
		slotbotServerClient.get<EventTypeDto[]>(`/events/types/guild/${guild}`).then((res) => res.data);
	// oxlint-disable-next-line react-hooks/rules-of-hooks see above
	return useQuery({
		queryKey: ['eventTypesByIdentifier', guild],
		queryFn: getEventTypes,
	});
}

export function useGetEventTypeForGuild(guildId: string): UseQueryResult<EventTypeDto[], Error> {
	const getEventTypes = () =>
		slotbotServerClient.get<EventTypeDto[]>(`/events/types/${guildId}`).then((res) => res.data);
	return useQuery({
		queryKey: ['eventTypes', guildId],
		queryFn: getEventTypes,
	});
}
