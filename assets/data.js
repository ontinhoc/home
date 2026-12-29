/* Dữ liệu nội dung của tinhocthaysu.top
 * Thêm bài mới: chỉ cần thêm một dòng vào đúng mảng bên dưới, mọi trang sẽ tự cập nhật.
 * Nguyên tắc: chỉ khai báo những gì ĐÃ CÓ trang thật.
 */
window.SITE_DATA = {
  contact: {
    name: 'Trần Công Sự',
    role: 'Giáo viên Tin học THPT',
    email: 'congsu2406@gmail.com',
    phone: '0973 089 747',
    zalo: '0973089747',
    facebook: 'https://www.facebook.com/welcome.to.trancongsu.Wall'
  },

  /* Mỗi lớp: học kỳ → danh sách bài. url lý thuyết tự suy ra: tin-<lớp>-bai-<n>-ly-thuyet.html */
  grades: {
    '10': {
      label: 'Lớp 10',
      status: 'soon',
      note: 'Đang biên soạn theo SGK Tin học 10 bộ thống nhất mới (định hướng Tin học ứng dụng).',
      terms: []
    },
    '11': {
      label: 'Lớp 11',
      terms: [
        { name: 'Học kỳ 1', lessons: [
          {"n": 1, "title": "Hệ điều hành", "quiz": "tin-11-bai-1.html"},
          {"n": 2, "title": "Thực hành sử dụng hệ điều hành", "quiz": "tin-11-bai-2.html"},
          {"n": 3, "title": "Phần mềm nguồn mở & phần mềm chạy trên Internet", "quiz": "tin-11-bai-3.html"},
          {"n": 4, "title": "Bên trong máy tính", "quiz": "tin-11-bai-4.html"},
          {"n": 5, "title": "Kết nối máy tính với các thiết bị số", "quiz": "tin-11-bai-5.html"},
          {"n": 6, "title": "Lưu trữ và chia sẻ tệp tin trên Internet"},
          {"n": 7, "title": "Thực hành tìm kiếm thông tin trên Internet"},
          {"n": 8, "title": "Thực hành nâng cao sử dụng thư điện tử và mạng xã hội"},
          {"n": 9, "title": "Giao tiếp an toàn trên Internet"},
          {"n": 10, "title": "Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí"},
          {"n": 11, "title": "Cơ sở dữ liệu"},
          {"n": 12, "title": "Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu"},
          {"n": 13, "title": "Cơ sở dữ liệu quan hệ"},
          {"n": 14, "title": "SQL – ngôn ngữ truy vấn có cấu trúc"},
          {"n": 15, "title": "Bảo mật và an toàn hệ CSDL"},
          {"n": 16, "title": "Công việc quản trị CSDL"}
        ]},
        { name: 'Học kỳ 2', lessons: [
          {"n": 17, "title": "Quản trị CSDL trên máy tính"},
          {"n": 18, "title": "Thực hành xác định cấu trúc bảng và các trường khóa"},
          {"n": 19, "title": "Thực hành tạo lập CSDL và các bảng", "extra": [["Thay thế MySQL bằng XAMPP", "thay_the_mysql_bang_xampp.html"], ["Làm việc với HeidiSQL", "lam-viec-voi-heidisql.html"]]},
          {"n": 20, "title": "Thực hành tạo lập các bảng có khóa ngoại"},
          {"n": 21, "title": "Thực hành cập nhật và truy xuất dữ liệu các bảng"},
          {"n": 22, "title": "Thực hành cập nhật bảng dữ liệu có tham chiếu"},
          {"n": 23, "title": "Thực hành truy xuất dữ liệu qua liên kết các bảng"},
          {"n": 24, "title": "Thực hành sao lưu dữ liệu"},
          {"n": 25, "title": "Phần mềm chỉnh sửa ảnh"},
          {"n": 26, "title": "Công cụ tinh chỉnh màu sắc và công cụ chọn"},
          {"n": 27, "title": "Công cụ vẽ và một số ứng dụng"},
          {"n": 28, "title": "Tạo ảnh động"},
          {"n": 29, "title": "Khám phá phần mềm làm phim"},
          {"n": 30, "title": "Biên tập phim"},
          {"n": 31, "title": "Thực hành tạo phim hoạt hình"}
        ]}
      ]
    },
    '12': {
      label: 'Lớp 12',
      terms: [
        { name: 'Học kỳ 1', lessons: [
          {"n": 1, "title": "Làm quen với Trí tuệ nhân tạo", "quiz": "tin-12-bai-1.html"},
          {"n": 2, "title": "Trí tuệ nhân tạo trong khoa học và đời sống", "quiz": "tin-12-bai-2.html"},
          {"n": 3, "title": "Một số thiết bị mạng thông dụng", "quiz": "tin-12-bai-3.html"},
          {"n": 4, "title": "Giao thức mạng", "quiz": "tin-12-bai-4.html"},
          {"n": 5, "title": "Thực hành chia sẻ tài nguyên trên mạng", "quiz": "tin-12-bai-5.html", "extra": [["Hướng dẫn kết nối 2 máy trong mạng LAN", "huong-dan-ket-noi-LAN.html"]]},
          {"n": 6, "title": "Giao tiếp và ứng xử trong không gian mạng", "quiz": "tin-12-bai-6.html"},
          {"n": 7, "title": "HTML và cấu trúc trang web"},
          {"n": 8, "title": "Định dạng văn bản"},
          {"n": 9, "title": "Tạo danh sách, bảng"},
          {"n": 10, "title": "Tạo liên kết"},
          {"n": 11, "title": "Chèn tệp tin đa phương tiện và khung nội tuyến vào trang web"},
          {"n": 12, "title": "Tạo biểu mẫu"},
          {"n": 13, "title": "Khái niệm, vai trò của CSS"},
          {"n": 14, "title": "Định dạng văn bản bằng CSS"},
          {"n": 15, "title": "Tạo màu cho chữ và nền"}
        ]},
        { name: 'Học kỳ 2', lessons: [
          {"n": 16, "title": "Định dạng khung"},
          {"n": 17, "title": "Các mức ưu tiên của bộ chọn"},
          {"n": 18, "title": "Thực hành tổng hợp thiết kế trang web"},
          {"n": 19, "title": "Dịch vụ sửa chữa & bảo trì máy tính"},
          {"n": 20, "title": "Nhóm nghề quản trị thuộc ngành công nghệ thông tin"},
          {"n": 21, "title": "Hội thảo hướng nghiệp"},
          {"n": 22, "title": "Thực hành kết nối các thiết bị số"},
          {"n": 23, "title": "Chuẩn bị xây dựng trang web"},
          {"n": 24, "title": "Xây dựng phần đầu trang web"},
          {"n": 25, "title": "Xây dựng phần thân và chân trang web"},
          {"n": 26, "title": "Tạo liên kết và thanh điều hướng", "extra": [["Kiểm tra bài cũ (Gemini)", "https://gemini.google.com/share/6461372aafaf"]]},
          {"n": 27, "title": "Biểu mẫu trên trang web"}
        ]}
      ]
    }
  },

  /* Ôn tập kiểm tra. current: true = đang mở, hiện trên trang chủ */
  reviews: [
    { grade: '11', name: 'Ôn tập cuối học kỳ 1 (2026–2027)', current: true, links: [
      ['Trắc nghiệm, Đúng/Sai & tự luận – có giải thích', 'tin-11-on-tap-ck1-2627.html']
    ]},
    { grade: '12', name: 'Ôn tập cuối học kỳ 1 (2026–2027)', current: true, links: [
      ['Trắc nghiệm & Đúng/Sai – có giải thích', 'tin-12-on-tap-ck1-2627.html']
    ]},
    { grade: '11', name: 'Ôn tập cuối học kỳ 1 (bộ câu hỏi cũ)', links: [
      ['Ôn tập trắc nghiệm', 'tin-11-on-tap-ck1.html'],
      ['Gợi ý trả lời tự luận', 'huong-dan-tu-luan-ck1-tin-11.html']
    ]},
    { grade: '12', name: 'Ôn tập cuối học kỳ 1 (bộ câu hỏi cũ)', links: [
      ['Ôn tập trắc nghiệm', 'tin-12-on-tap-ck1.html']
    ]},
    { grade: '11', name: 'Ôn tập giữa học kỳ 1', links: [
      ['Ôn tập trắc nghiệm', 'tin-11-on-tap-gk1.html'],
      ['Gợi ý trả lời tự luận', 'huong-dan-tu-luan-gk1-tin-11.html'],
      ['Làm bài kiểm tra trực tuyến', 'https://ontinhoc.github.io/Tin11.GK1.26.27/']
    ]},
    { grade: '12', name: 'Ôn tập giữa học kỳ 1', links: [
      ['Ôn tập trắc nghiệm', 'tin-12-on-tap-gk1.html'],
      ['Làm bài kiểm tra trực tuyến', 'https://ontinhoc.github.io/tin12-ontap-gk1-26.27/']
    ]},
    { grade: '11', name: 'Ôn tập giữa học kỳ 2', links: [
      ['Đề cương (Google Docs)', 'https://docs.google.com/document/d/1_024tHG_entbvGyt42oY282jrIZWfC7Z/edit?usp=sharing'],
      ['Luyện đề cương (Wayground)', 'https://wayground.com/join?gc=19893150'],
      ['Hướng dẫn phần tự luận', 'huong-dan-tu-luan-gk2-tin-11.html']
    ]},
    { grade: '11', name: 'Ôn tập cuối học kỳ 2', links: [
      ['Ôn luyện (Wayground)', 'https://wayground.com/join?gc=488141'],
      ['Phần tự luận trong đề cương', 'huong-dan-tu-luan-ck2-tin-11.html']
    ]},
    { grade: '12', name: 'Ôn tập giữa học kỳ 2', links: [
      ['Đề cương (Google Docs)', 'https://docs.google.com/document/d/1BuSb8DO0ToMh_dduKb9OXoJkbfThujkT/edit?usp=sharing'],
      ['Luyện đề cương (Wayground)', 'https://wayground.com/join?gc=20375361']
    ]},
    { grade: '12', name: 'Ôn tập cuối học kỳ 2', links: [
      ['Đề cương (Google Docs)', 'https://docs.google.com/document/d/1pGCSMnCeu4RlNhtB9SgxASrJarkGkINJ/edit?usp=sharing'],
      ['Luyện đề (Wayground)', 'https://wayground.com/join?gc=64800721']
    ]}
  ],

  /* Hoạt động trải nghiệm, hướng nghiệp 11 */
  experience: [
    ['Chủ đề 5. Phát triển cộng đồng', 'hdtnhn11-cd5.html'],
    ['Chủ đề 6. Bảo tồn cảnh quan thiên nhiên', 'hdtnhn11-cd6.html'],
    ['Chủ đề 7. Bảo vệ môi trường', 'hdtnhn11-cd7.html'],
    ['Chủ đề 8. Các nhóm nghề cơ bản và yêu cầu của thị trường lao động', 'hdtnhn11-cd8.html'],
    ['Chủ đề 9. Rèn luyện phẩm chất, năng lực phù hợp với nhóm nghề lựa chọn', 'hdtnhn11-cd9.html']
  ],

  /* Góc Tin học: bài viết, hướng dẫn. tag: ai | laptrinh | vanphong | maytinh | csdl | mang | congcu */
  articles: [
    { title: 'Thay thế MySQL bằng XAMPP', url: 'thay_the_mysql_bang_xampp.html', tag: 'csdl',
      desc: 'Cài XAMPP để có MySQL chạy ngay trên máy, phục vụ các bài thực hành CSDL lớp 11.' },
    { title: 'Làm việc với HeidiSQL', url: 'lam-viec-voi-heidisql.html', tag: 'csdl',
      desc: 'Tạo CSDL, bảng, khóa và truy vấn bằng giao diện trực quan của HeidiSQL.' },
    { title: 'Kết nối và chia sẻ giữa 2 máy trong mạng LAN', url: 'huong-dan-ket-noi-LAN.html', tag: 'mang',
      desc: 'Từng bước chia sẻ thư mục, máy in giữa hai máy tính trong cùng mạng nội bộ.' },
    { title: 'Gọi tên ngẫu nhiên trong lớp học', url: 'random-names.html', tag: 'congcu',
      desc: 'Công cụ cho giáo viên: nhập danh sách lớp, gọi tên ngẫu nhiên, xuất danh sách đã gọi.' }
  ],

  tags: {
    ai: 'Kỹ năng AI', laptrinh: 'Lập trình', vanphong: 'Tin học văn phòng', maytinh: 'Máy tính & thủ thuật',
    csdl: 'Cơ sở dữ liệu', mang: 'Mạng máy tính', congcu: 'Công cụ lớp học'
  }
};
