import React from 'react';
import { GRID_PHOTOS } from '../constants/gridPhotos';
import GridPhotoCell from './GridPhotoCell';

/**
 * GridPhotoSystem
 * 
 * Maps every photograph to exactly one grid cell on the spherical dome.
 * All four boundaries of every photo align precisely with the silver grid lines.
 * Negative space is preserved across unmapped cells.
 */
export default function GridPhotoSystem({ offsetRef, onSelectPhoto, activePhotoId }) {
  return (
    <group name="grid-photo-system">
      {GRID_PHOTOS.map((photo) => (
        <GridPhotoCell
          key={photo.id}
          photo={photo}
          offsetRef={offsetRef}
          onSelectPhoto={onSelectPhoto}
          activePhotoId={activePhotoId}
        />
      ))}
    </group>
  );
}
