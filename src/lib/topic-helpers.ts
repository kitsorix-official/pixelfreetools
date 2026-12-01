import topicMap from '@/data/topic-map.json';

export interface TopicSpoke {
  hub: string;
  slug: string;
  url: string;
  primaryKeyword: string;
  title: string;
  h1: string;
  intent: string;
}

export interface TopicHub {
  id: string;
  url: string;
  title: string;
  h1: string;
  primaryKeyword: string;
  intent: string;
  description: string;
}

export const HUB_LABELS: Record<string, string> = {
  algorithms: 'Algorithms',
  resolutions: 'Resolutions',
  glossary: 'Glossary',
  formats: 'Formats',
  guides: 'Guides',
};

export function getAllHubs(): TopicHub[] {
  return topicMap.hubs;
}

export function getHubById(id: string): TopicHub | undefined {
  return topicMap.hubs.find((h) => h.id === id);
}

export function getAllSpokes(): TopicSpoke[] {
  return topicMap.spokes;
}

export function getSpokesByHub(hub: string): TopicSpoke[] {
  return topicMap.spokes.filter((s) => s.hub === hub);
}

export function resolveRelatedLinks(urls: string[]): { url: string; label: string; hub: string }[] {
  const allSpokes = topicMap.spokes;
  const allHubs = topicMap.hubs;

  return urls.map((url) => {
    const spoke = allSpokes.find((s) => s.url === url);
    if (spoke) {
      return {
        url: spoke.url,
        label: spoke.h1,
        hub: HUB_LABELS[spoke.hub] ?? spoke.hub,
      };
    }
    const hub = allHubs.find((h) => h.url === url);
    if (hub) {
      return {
        url: hub.url,
        label: hub.h1,
        hub: 'Hub',
      };
    }
    return { url, label: url, hub: 'Reference' };
  });
}
