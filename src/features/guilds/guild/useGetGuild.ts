import {infiniteQueryOptions, useInfiniteQuery, useQuery, UseQueryResult} from '@tanstack/react-query';
import {GuildConfigDto, GuildDetailsDto, GuildDiscordIntegrationDto, UserInGuildDto} from '../guildTypes';
import slotbotServerClient from '../../../hooks/slotbotServerClient';
import {FrontendPageable} from '../../../utils/pagination';

export function useGetGuild(guildId: string): UseQueryResult<GuildDetailsDto, Error> {
	const getGuild = () => slotbotServerClient.get<GuildDetailsDto>(`/guilds/${guildId}`).then((res) => res.data);
	return useQuery({
		queryKey: ['guilds', guildId],
		queryFn: getGuild,
	});
}

export function useGetGuildConfig(guildId: string): UseQueryResult<GuildConfigDto, Error> {
	const getGuildConfig = () =>
		slotbotServerClient.get<GuildConfigDto>(`/guilds/${guildId}/config`).then((res) => res.data);
	return useQuery({
		queryKey: ['guilds', guildId, 'config'],
		queryFn: getGuildConfig,
	});
}

export function useGetDiscordIntegration(guildId: string): UseQueryResult<GuildDiscordIntegrationDto, Error> {
	const getDiscordIntegration = () =>
		slotbotServerClient.get<GuildDiscordIntegrationDto>(`/guilds/${guildId}/discord`).then((res) => res.data);
	return useQuery({
		queryKey: ['guilds', guildId, 'discord'],
		queryFn: getDiscordIntegration,
	});
}

/**
 * Query options for the paginated users of a guild. Use the `queryKey` to read or update the cached pages type-safely.
 */
export function guildUsersQueryOptions(guildId: string) {
	const getGuildUsers = ({pageParam}: {pageParam: number}) =>
		slotbotServerClient
			.get<FrontendPageable<UserInGuildDto>>(`/guilds/${guildId}/users?size=5&page=${pageParam}`)
			.then((res) => res.data);
	return infiniteQueryOptions({
		queryKey: ['guildUsers', guildId],
		queryFn: getGuildUsers,
		initialPageParam: 0,
		getNextPageParam: (lastPage, _allPages) => {
			const {totalPages, number} = lastPage.page;
			if (number < totalPages - 1) {
				return number + 1;
			}
			return undefined;
		},
	});
}

export function useGetGuildUsers(guildId: string) {
	return useInfiniteQuery(guildUsersQueryOptions(guildId));
}
