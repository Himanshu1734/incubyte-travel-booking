import type { NextFunction, Request, Response } from 'express';
import { parseSeatQuantityInput } from '../bookings/booking.validation.js';
import type { TravelService } from './travel.service.js';
import { parseTravelInput, parseTravelSearchQuery } from './travel.validation.js';

export class TravelController {
  private readonly travelService: TravelService;

  constructor(travelService: TravelService) {
    this.travelService = travelService;
  }

  public create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const input = parseTravelInput(req.body);
      const travel = this.travelService.createTravel(input);
      res.status(201).json({ travel });
    } catch (error) {
      next(error);
    }
  };

  public list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const travels = this.travelService.listUpcomingTravels();
      res.status(200).json({ travels });
    } catch (error) {
      next(error);
    }
  };

  public search = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const filters = parseTravelSearchQuery(req.query as Record<string, unknown>);
      const travels = this.travelService.searchTravels(filters);
      res.status(200).json({ travels });
    } catch (error) {
      next(error);
    }
  };

  public getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const travel = this.travelService.getTravelById(String(req.params.id));
      res.status(200).json({ travel });
    } catch (error) {
      next(error);
    }
  };

  public update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const input = parseTravelInput(req.body);
      const travel = this.travelService.updateTravel(String(req.params.id), input);
      res.status(200).json({ travel });
    } catch (error) {
      next(error);
    }
  };

  public remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      this.travelService.deleteTravel(String(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  public addSeats = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const seats = parseSeatQuantityInput(req.body);
      const travel = this.travelService.addSeats(String(req.params.id), seats);
      res.status(200).json({ travel });
    } catch (error) {
      next(error);
    }
  };
}
