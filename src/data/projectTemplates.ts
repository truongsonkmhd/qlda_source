import { ProjectTemplate } from "@/types/project"

export const constructionProjectTemplate: ProjectTemplate = {
  id: "construction-standard",
  name: "Dự Án Xây Dựng Tiêu Chuẩn",
  description: "Template chuẩn cho các dự án xây dựng theo quy định pháp luật Việt Nam",
  category: "construction",
  phases: [
    {
      name: "GIAI ĐOẠN CHUẨN BỊ ĐẦU TƯ",
      description: "Áp dụng Nghị định 15/2021/NĐ-CP, Luật Xây dựng 2014",
      order: 1,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-1",
          name: "Lập Báo cáo nghiên cứu tiền khả thi",
          description: "Đánh giá sơ bộ tính khả thi về kỹ thuật, tài chính, môi trường.",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Điều 7 Luật Xây dựng",
          documents: []
        },
        {
          phaseId: "phase-1",
          name: "Phê duyệt chủ trương đầu tư",
          description: "Cơ quan có thẩm quyền (UBND cấp tỉnh/Bộ) phê duyệt.",
          status: "not_started",
          priority: "critical",
          progress: 0,
          legalBasis: "Điều 18 Nghị định 15/2021",
          documents: []
        },
        {
          phaseId: "phase-1",
          name: "Lập Dự án đầu tư (Báo cáo nghiên cứu khả thi)",
          description: "Chi tiết hóa thiết kế, tổng mức đầu tư, giải pháp kỹ thuật.",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Thông tư 05/2021/TT-BXD",
          documents: []
        }
      ],
      legalBasis: "Nghị định 15/2021/NĐ-CP, Luật Xây dựng 2014"
    },
    {
      name: "GIAI ĐOẠN THIẾT KẾ & PHÊ DUYỆT DỰ ÁN",
      description: "Áp dụng Nghị định 06/2021/NĐ-CP, Thông tư 09/2021/TT-BXD",
      order: 2,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-2",
          name: "Thiết kế cơ sở",
          description: "Đảm bảo tuân thủ quy chuẩn QCVN.",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Phụ lục I Nghị định 06/2021",
          documents: []
        },
        {
          phaseId: "phase-2",
          name: "Thẩm định, phê duyệt thiết kế & dự toán",
          description: "Thẩm định độc lập (với dự án nhóm A, B).",
          status: "not_started",
          priority: "critical",
          progress: 0,
          legalBasis: "Điều 10 Nghị định 06/2021",
          documents: []
        },
        {
          phaseId: "phase-2",
          name: "Xác định tổng mức đầu tư",
          description: "Tính toán chi phí theo đơn giá địa phương.",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Thông tư 09/2021/TT-BXD",
          documents: []
        }
      ],
      legalBasis: "Nghị định 06/2021/NĐ-CP, Thông tư 09/2021/TT-BXD"
    },
    {
      name: "GIAI ĐOẠN ĐẤU THẦU & LỰA CHỌN NHÀ THẦU",
      description: "Áp dụng Luật Đấu thầu 2013, Thông tư 04/2023/TT-BKHĐT",
      order: 3,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-3",
          name: "Lập hồ sơ mời thầu",
          description: "Tuân thủ hình thức đấu thầu (rộng rãi, hạn chế, chỉ định thầu).",
          status: "not_started",
          priority: "high",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-3",
          name: "Tổ chức đấu thầu qua mạng",
          description: "Bắt buộc áp dụng với dự án sử dụng ngân sách (Hệ thống mạng đấu thầu quốc gia).",
          status: "not_started",
          priority: "critical",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-3",
          name: "Phê duyệt kết quả lựa chọn nhà thầu",
          description: "Công bố công khai kết quả theo quy định.",
          status: "not_started",
          priority: "high",
          progress: 0,
          documents: []
        }
      ],
      legalBasis: "Luật Đấu thầu 2013, Thông tư 04/2023/TT-BKHĐT"
    },
    {
      name: "GIAI ĐOẠN THI CÔNG XÂY DỰNG",
      description: "Áp dụng Nghị định 06/2021/NĐ-CP, Thông tư 01/2021/TT-BXD",
      order: 4,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-4",
          name: "Bàn giao mặt bằng, giám sát thi công",
          description: "Nhà thầu phải có chứng chỉ năng lực (theo Điều 25 Nghị định 06/2021).",
          status: "not_started",
          priority: "critical",
          progress: 0,
          legalBasis: "Điều 25 Nghị định 06/2021",
          documents: []
        },
        {
          phaseId: "phase-4",
          name: "Quản lý chất lượng & an toàn lao động",
          description: "Kiểm tra vật liệu đầu vào (Thông tư 17/2021/TT-BXD). Báo cáo định kỳ tai nạn lao động (Thông tư 01/2021).",
          status: "not_started",
          priority: "critical",
          progress: 0,
          legalBasis: "Thông tư 17/2021/TT-BXD, Thông tư 01/2021",
          documents: []
        },
        {
          phaseId: "phase-4",
          name: "Kiểm soát tiến độ & chi phí",
          description: "Đối chiếu với tiến độ được duyệt, xử lý phát sinh (Nghị định 10/2021).",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Nghị định 10/2021",
          documents: []
        }
      ],
      legalBasis: "Nghị định 06/2021/NĐ-CP, Thông tư 01/2021/TT-BXD"
    },
    {
      name: "GIAI ĐOẠN NGHIỆM THU, HOÀN CÔNG",
      description: "Áp dụng Thông tư 13/2021/TT-BXD, Thông tư 07/2023/TT-BXD",
      order: 5,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-5",
          name: "Nghiệm thu từng hạng mục",
          description: "Lập biên bản nghiệm thu có đủ chữ ký (Chủ đầu tư, Nhà thầu, Giám sát).",
          status: "not_started",
          priority: "critical",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-5",
          name: "Lập hồ sơ hoàn công",
          description: "Bao gồm: Bản vẽ hoàn công, chứng chỉ vật liệu, biên bản thử nghiệm.",
          status: "not_started",
          priority: "high",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-5",
          name: "Quyết toán vốn đầu tư",
          description: "Rà soát chi phí phát sinh, nộp hồ sơ quyết toán (Thông tư 09/2021).",
          status: "not_started",
          priority: "high",
          progress: 0,
          legalBasis: "Thông tư 09/2021",
          documents: []
        }
      ],
      legalBasis: "Thông tư 13/2021/TT-BXD, Thông tư 07/2023/TT-BXD"
    },
    {
      name: "GIAI ĐOẠN VẬN HÀNH & ĐÁNH GIÁ HIỆU QUẢ",
      description: "Áp dụng Nghị định 15/2021/NĐ-CP",
      order: 6,
      status: "not_started",
      tasks: [
        {
          phaseId: "phase-6",
          name: "Bàn giao đưa vào sử dụng",
          description: "Kiểm tra bảo hành công trình (tối thiểu 24 tháng).",
          status: "not_started",
          priority: "high",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-6",
          name: "Đánh giá sau đầu tư",
          description: "Đo lường hiệu quả kinh tế - xã hội (theo KPI ban đầu).",
          status: "not_started",
          priority: "medium",
          progress: 0,
          documents: []
        },
        {
          phaseId: "phase-6",
          name: "Báo cáo tổng kết dự án",
          description: "Gửi cơ quan quản lý cấp trên (Sở Xây dựng/Bộ).",
          status: "not_started",
          priority: "medium",
          progress: 0,
          documents: []
        }
      ],
      legalBasis: "Nghị định 15/2021/NĐ-CP"
    }
  ]
}

export const projectTemplates: ProjectTemplate[] = [
  constructionProjectTemplate
]