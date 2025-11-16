import { Request, Response } from "express";
import { CallsService } from "../services/calls.service";

const callsService = CallsService.getInstance();

import { logger } from '../utils/logger';

export const getAllCalls = async (req: Request, res: Response) => {
  try {
    const result = await callsService.getCalls(req.query);

    if (!result || !result.pagination) {
      logger.error('Invalid response from service');
      return res.status(500).json({ error: "Invalid service response" });
    }

    const {
      total = 0,
      totalPages = 0,
      currentPage = 1,
      pageSize = 100,
      hasNextPage = false,
      hasPreviousPage = false
    } = result.pagination;

    // Set pagination headers with safe values
    res.set({
      'X-Total-Count': String(total),
      'X-Total-Pages': String(totalPages),
      'X-Current-Page': String(currentPage),
      'X-Page-Size': String(pageSize),
      'X-Has-Next-Page': String(hasNextPage),
      'X-Has-Previous-Page': String(hasPreviousPage)
    });

    res.json(result.data || []);
  } catch (error) {
    logger.error("Service Error:", error);
    res.status(500).json({ 
      error: "Failed to fetch data",
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
