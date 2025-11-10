import React from 'react';
import { User } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { MapPin, Star, Award } from 'lucide-react';

interface HandymanCardProps {
  handyman: User & { distance?: number; relevance?: number };
}

export const HandymanCard: React.FC<HandymanCardProps> = ({ handyman }) => {
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-800 text-lg">{handyman.name}</h3>
            {handyman.verifiedBadge && (
              <div title="Verified Professional">
                <Award className="w-5 h-5 text-accent" />
              </div>
            )}
            {handyman.isPremium && (
              <Badge variant="warning" className="text-xs">Premium</Badge>
            )}
          </div>
          {handyman.companyName && (
            <p className="text-sm text-gray-600 mb-2">{handyman.companyName}</p>
          )}
        </div>
        {handyman.rating !== undefined && handyman.rating > 0 && (
          <div className="flex items-center gap-1 bg-warning bg-opacity-10 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-warning fill-warning" />
            <span className="text-sm font-semibold text-gray-800">{handyman.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {handyman.skills && handyman.skills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {handyman.skills.slice(0, 4).map((skill, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {handyman.skills.length > 4 && (
            <Badge variant="secondary" className="text-xs">
              +{handyman.skills.length - 4} more
            </Badge>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span>{handyman.location.address}</span>
        </div>
        {handyman.distance !== undefined && (
          <span className="font-medium text-primary">
            {handyman.distance.toFixed(1)} km away
          </span>
        )}
      </div>
    </Card>
  );
};
