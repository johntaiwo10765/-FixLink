import { Job, User, Location } from '../types';

export class GeoService {
  /**
   * Calculate distance between two coordinates using Haversine formula
   * Returns distance in kilometers
   */
  static calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return Math.round(distance * 10) / 10; // Round to 1 decimal place
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Find nearby handymen within specified radius
   */
  static findNearbyHandymen(
    userLocation: Location,
    allHandymen: User[],
    radiusKm: number = 50,
    skills?: string[]
  ): Array<User & { distance: number }> {
    const handymenWithDistance = allHandymen.map((handyman) => ({
      ...handyman,
      distance: this.calculateDistance(
        userLocation.lat,
        userLocation.lng,
        handyman.location.lat,
        handyman.location.lng
      ),
    }));

    // Filter by radius
    let filtered = handymenWithDistance.filter((h) => h.distance <= radiusKm);

    // Filter by skills if provided
    if (skills && skills.length > 0) {
      filtered = filtered.filter((h) =>
        skills.some((skill) =>
          h.skills?.some((hSkill) => hSkill.toLowerCase().includes(skill.toLowerCase()))
        )
      );
    }

    // Sort by distance
    return filtered.sort((a, b) => a.distance - b.distance);
  }

  /**
   * Find nearby jobs within specified radius
   */
  static findNearbyJobs(
    userLocation: Location,
    allJobs: Job[],
    radiusKm: number = 50
  ): Array<Job & { distance: number }> {
    const jobsWithDistance = allJobs.map((job) => ({
      ...job,
      distance: this.calculateDistance(
        userLocation.lat,
        userLocation.lng,
        job.location.lat,
        job.location.lng
      ),
    }));

    // Filter by radius and sort by distance
    return jobsWithDistance
      .filter((j) => j.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  }

  /**
   * Sort items by proximity to user location
   */
  static sortByProximity<T extends { location: Location }>(
    items: T[],
    userLat: number,
    userLng: number
  ): Array<T & { distance: number }> {
    const itemsWithDistance = items.map((item) => ({
      ...item,
      distance: this.calculateDistance(userLat, userLng, item.location.lat, item.location.lng),
    }));

    return itemsWithDistance.sort((a, b) => a.distance - b.distance);
  }

  /**
   * Get formatted distance string
   */
  static formatDistance(distanceKm: number): string {
    if (distanceKm < 1) {
      return `${Math.round(distanceKm * 1000)}m away`;
    }
    return `${distanceKm}km away`;
  }
}
