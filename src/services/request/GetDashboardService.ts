import { requestRepository } from '../../repositories/RequestRepository';
import { RequestRisk, RequestStatus } from '../../types/TablesEnums';
import { priceTable } from '../../utils/functions';

export class GetDashboardService {
  async execute() {
    const [requests, totalRequests] = await requestRepository.findAndCount({
      relations: ['statusHistory', 'modality', 'client'],
    });

    const resolution = requests.reduce(
      (accumulator, request) => {
        const finalStatusHistory = request.statusHistory.find(
          history =>
            history.newStatus === RequestStatus.REJECTED ||
            history.newStatus === RequestStatus.CONTRACTED
        );
        if (!finalStatusHistory) {
          return accumulator;
        }
        const durationInDays =
          (finalStatusHistory.createdAt.getTime() - request.createdAt.getTime()) /
          (1000 * 60 * 60 * 24);

        console.log('days:', durationInDays);

        return {
          totalTime: accumulator.totalTime + durationInDays,
          resolvedRequests: accumulator.resolvedRequests + 1,
        };
      },
      {
        totalTime: 0,
        resolvedRequests: 0,
      }
    );

    console.log('totalTime:', resolution);

    const meanTimeToResolution =
      resolution.resolvedRequests > 0
        ? Number((resolution.totalTime / resolution.resolvedRequests).toFixed(1))
        : 0;

    let requestedRequests = 0;
    let underAnalysisRequests = 0;
    let pendingDocumentationRequests = 0;
    let approvedRequests = 0;
    let contractedRequests = 0;
    let rejectedRequests = 0;
    let cancelledRequests = 0;

    let lowRequests = 0;
    let mediumRequests = 0;
    let highRequests = 0;

    let requestsAbove30perCent = 0;

    type ModalityDashboardType = {
      name: string;
      count: number;
    };

    let requestsByModalities: Record<string, ModalityDashboardType> = {};

    requests.forEach(request => {
      if (request.status === RequestStatus.REQUESTED) {
        requestedRequests++;
      } else if (request.status === RequestStatus.UNDER_ANALYSIS) {
        underAnalysisRequests++;
      } else if (request.status === RequestStatus.PENDING_DOCUMENTATION) {
        pendingDocumentationRequests++;
      } else if (request.status === RequestStatus.APPROVED) {
        approvedRequests++;
      } else if (request.status === RequestStatus.CONTRACTED) {
        contractedRequests++;
      } else if (request.status === RequestStatus.REJECTED) {
        rejectedRequests++;
      } else if (request.status === RequestStatus.CANCELLED) {
        cancelledRequests++;
      }

      if (request.risk === RequestRisk.LOW) {
        lowRequests++;
      } else if (request.risk === RequestRisk.MEDIUM) {
        mediumRequests++;
      } else {
        highRequests++;
      }

      if (request.modality.rate && request.modality.numberOfInstallments && request.client.income) {
        const pmt = priceTable(
          request.value,
          request.modality.rate,
          request.modality.numberOfInstallments
        );
        if (pmt > request.client.income * 0.3) {
          requestsAbove30perCent++;
        }
      }

      if (!Object.hasOwn(requestsByModalities, request.modality.fieldname)) {
        requestsByModalities[request.modality.fieldname] = {
          name: request.modality.name,
          count: 1,
        };
      } else {
        requestsByModalities[request.modality.fieldname] = {
          ...requestsByModalities[request.modality.fieldname],
          count: requestsByModalities[request.modality.fieldname].count + 1,
        };
      }
    });

    return {
      totalRequests,
      meanTimeToResolution,
      status: {
        requested: rejectedRequests,
        underAnalysis: underAnalysisRequests,
        pendingDocumentation: pendingDocumentationRequests,
        approved: approvedRequests,
        contracted: contractedRequests,
        rejected: rejectedRequests,
        cancelled: cancelledRequests,
      },
      modalities: requestsByModalities,

      risk: {
        low: lowRequests,
        medium: mediumRequests,
        high: highRequests,
        requestsAbove30perCent: 7,
      },
    };
  }
}

export const getDashboardService = new GetDashboardService();
