import slotbotServerClient from '../../hooks/slotbotServerClient';
import {useQuery} from '@tanstack/react-query';

export function useGetFeatureFlags() {
	const getFeatureFlags = () => slotbotServerClient.get<MaybeFeatureFlag[]>('/feature-flags').then((res) => res.data);
	return useQuery({
		queryKey: ['feature-flags'],
		queryFn: getFeatureFlags,
		staleTime: 1000 * 60 * 5,
	});
}

/**
 * Not complete list of available feature flags
 */
export enum FeatureFlag {
	GUILD_CREATION = 'GUILD_CREATION',
}

export type MaybeFeatureFlag = FeatureFlag | string;
