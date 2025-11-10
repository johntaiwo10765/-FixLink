import { User, UserRole, Location } from '../types';
import { GeoService } from './geoService';

export class SearchService {
  /**
   * Search handymen by skills with client-side fuzzy matching
   */
  static searchHandymen(
    query: string,
    allUsers: User[],
    userLocation?: Location,
    radiusKm: number = 50
  ): Array<User & { distance?: number; relevance: number }> {
    // Filter only handymen
    const handymen = allUsers.filter((user) => user.role === UserRole.HANDYMAN);

    if (!query.trim()) {
      // If no query, return all handymen sorted by premium status and proximity
      if (userLocation) {
        const nearby = GeoService.findNearbyHandymen(userLocation, handymen, radiusKm);
        return this.boostPremiumUsers(nearby.map((h) => ({ ...h, relevance: 0 })));
      } else {
        return this.boostPremiumUsers(handymen.map((h) => ({ ...h, relevance: 0 })));
      }
    }

    // Tokenize query
    const tokens = query.toLowerCase().split(/\s+/).filter((t) => t.length > 0);

    // Score each handyman based on relevance
    const scoredHandymen = handymen.map((handyman) => {
      let relevance = 0;

      // Check name match
      const nameLower = handyman.name.toLowerCase();
      tokens.forEach((token) => {
        if (nameLower.includes(token)) {
          relevance += 10;
        }
      });

      // Check company name match
      if (handyman.companyName) {
        const companyLower = handyman.companyName.toLowerCase();
        tokens.forEach((token) => {
          if (companyLower.includes(token)) {
            relevance += 8;
          }
        });
      }

      // Check skills match (highest priority)
      if (handyman.skills) {
        handyman.skills.forEach((skill) => {
          const skillLower = skill.toLowerCase();
          tokens.forEach((token) => {
            if (skillLower.includes(token)) {
              relevance += 15;
            }
            // Partial match
            if (token.length >= 3 && skillLower.includes(token.substring(0, 3))) {
              relevance += 5;
            }
          });
        });
      }

      return { ...handyman, relevance };
    });

    // Filter out zero relevance
    let results = scoredHandymen.filter((h) => h.relevance > 0);

    // Add distance if location provided
    if (userLocation) {
      const resultsWithDistance = results.map((h) => ({
        ...h,
        distance: GeoService.calculateDistance(
          userLocation.lat,
          userLocation.lng,
          h.location.lat,
          h.location.lng
        ),
      }));

      // Filter by radius
      results = resultsWithDistance.filter((h) => h.distance <= radiusKm);
    }

    // Boost premium users and sort
    return this.boostPremiumUsers(results);
  }

  /**
   * Boost premium users in search results
   */
  static boostPremiumUsers<T extends User & { relevance: number }>(results: T[]): T[] {
    return results.sort((a, b) => {
      // Premium users get priority
      if (a.isPremium && !b.isPremium) return -1;
      if (!a.isPremium && b.isPremium) return 1;

      // Then sort by relevance
      if (b.relevance !== a.relevance) {
        return b.relevance - a.relevance;
      }

      // Then by distance if available
      if ('distance' in a && 'distance' in b) {
        return (a as any).distance - (b as any).distance;
      }

      // Finally by rating
      return (b.rating || 0) - (a.rating || 0);
    });
  }

  /**
   * Get popular skills for autocomplete/suggestions
   */
  static getPopularSkills(allUsers: User[]): string[] {
    const skillCounts = new Map<string, number>();

    allUsers
      .filter((user) => user.role === UserRole.HANDYMAN)
      .forEach((handyman) => {
        handyman.skills?.forEach((skill) => {
          const skillLower = skill.toLowerCase();
          skillCounts.set(skillLower, (skillCounts.get(skillLower) || 0) + 1);
        });
      });

    return Array.from(skillCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([skill]) => skill);
  }

  /**
   * Index user for search (placeholder for future enhancement)
   */
  static indexUser(user: User): void {
    // In a real implementation, this would index the user in a search engine
    // For now, we're using client-side search, so this is a no-op
    console.log(`User ${user.id} indexed for search`);
  }
}
