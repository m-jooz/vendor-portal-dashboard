import { Modal, Upload, message, UploadFile, UploadProps, FormInstance } from "antd";
import React, { useEffect } from "react";
import { useState } from "react";
import { LoadingOutlined, UploadOutlined } from "@ant-design/icons";
import { usePost } from "@/hooks/axios/use-post";
import { RcFile } from "antd/es/upload";

/**
 * ImagePreview is a React component that displays image thumbnails, allows previews,
 * and handles image uploads either by direct form data submission or by retrieving a URL from the server.
 *
 * @component
 *
 * @param {Object} props - Component props.
 * @param {Object} props.form - The form instance used to control the image field (e.g. Ant Design Form instance).
 * @param {string} props.imgUrl - The default image URL to display when the component loads.
 * @param {string} props.formName - The name of the form field where the uploaded image URL or file is stored.
 * @param {number} [props.numberOfUpload=1] - Maximum number of images that can be uploaded.
 * @param {boolean} [props.imageUploader=false] - Determines how images are uploaded:
 *   - `true`: Upload image using FormData directly to the server.
 *   - `false`: Request to server returns a URL which is then set in the form.
 *
 * @returns {JSX.Element} The rendered ImagePreview component.
 */
type ImagePreviewProps = {
  form: FormInstance;
  imgUrl: string | Array<{ id: string; url: string }>;
  formName: string;
  numberOfUpload?: number;
  imageUploader?: boolean;
};

function ImagePreview({
  form,
  imgUrl,
  formName,
  numberOfUpload = 1,
  imageUploader = false,
}: ImagePreviewProps) {
  const { loading: loadingImageUpload, request: requestImageUpload } = usePost("/image_upload", {
    autoRun: false,
  });

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>("");
  const [previewTitle, setPreviewTitle] = useState<string>("");
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const handleCancel = () => setPreviewOpen(false);
  const handlePreview: UploadProps["onPreview"] = async (file) => {
    setPreviewImage(file.url || file.thumbUrl || "");

    setPreviewOpen(true);

    setPreviewTitle(
      file.name || (file.url ? file.url.substring(file.url.lastIndexOf("/") + 1) : "preview")
    );
  };

  const getBase64 = (img: RcFile, callback: (url: string) => void) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => callback(String(reader.result)));
    reader.readAsDataURL(img);
  };

  const handleChange: UploadProps["onChange"] = (info) => {
    const size = info.file.originFileObj?.size;
    if (size && size > MAX_FILE_SIZE) {
      message.error("File size must be smaller than 10MB");
      return; // Prevent upload
    } else {
      let fileList = [...info.fileList];

      // Get this url from response in real world.
      if (info.file.originFileObj) getBase64(info.file.originFileObj, (/*url*/) => {});

      if (!imageUploader) {
        setFileList(fileList);
        form.setFieldsValue({
          [formName]: fileList.map((f) => f.originFileObj).filter(Boolean),
        });
      }
    }
  };

  const handleDelete: UploadProps["onRemove"] = (fileRemoved) => {
    if (fileList.length === 1) {
      setFileList([]);
      form.setFieldsValue({
        [formName]: "",
      });
    } else {
      const filterImages = fileList.filter((file) => file.uid !== fileRemoved.uid);
      setFileList(filterImages);
      form.setFieldsValue({
        [formName]: filterImages,
      });
    }
  };

  useEffect(() => {
    if (imgUrl && fileList?.length < 1) {
      if (Array.isArray(imgUrl)) {
        const newImage: UploadFile[] = [];
        imgUrl.forEach((img) => {
          newImage.push({
            uid: img.id,
            name: "preview.png",
            status: "done",
            url: img.url,
          });
        });
        setFileList(newImage);
        form.setFieldsValue({
          [formName]: newImage,
        });
      } else {
        //it means there's one image
        setFileList([
          {
            uid: "-2",
            name: "preview.png",
            status: "done",
            url: imgUrl,
          },
        ]);
      }
    }
  }, []);

  return (
    <>
      <Upload
        accept="image/*"
        multiple={true}
        listType="picture-card"
        fileList={fileList}
        onPreview={handlePreview}
        onChange={handleChange}
        onRemove={handleDelete}
        maxCount={numberOfUpload}
        customRequest={async (options) => {
          const { onSuccess, onError, file } = options;
          try {
            if (imageUploader) {
              const formData = new FormData();
              formData.append("image", file as Blob);
              await requestImageUpload(formData).then((res) => {
                if (numberOfUpload == 1) {
                  form.setFieldsValue({
                    [formName]: res,
                  });
                  setFileList([
                    {
                      uid: "-2",
                      name: "preview.png",
                      status: "done",
                      url: res,
                    },
                  ]);
                } else {
                  const arrayImage = form.getFieldValue(formName) || [];
                  arrayImage.push({
                    uid: String(Math.random()),
                    name: "preview.png",
                    status: "done",
                    url: res,
                  });
                  form.setFieldsValue({
                    [formName]: arrayImage,
                  });

                  setFileList(arrayImage);
                }
              });
            }
            onSuccess?.("Ok");
          } catch (err: any) {
            console.log(err);
            onError?.(err as Error);
          }
        }}
      >
        {fileList.length >= numberOfUpload ? null : (
          <div>
            {loadingImageUpload ? <LoadingOutlined /> : <UploadOutlined />}
            <div
              style={{
                marginTop: 8,
              }}
            >
              Upload
            </div>
          </div>
        )}
      </Upload>
      <Modal open={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel}>
        <img
          alt="example"
          style={{
            width: "100%",
          }}
          src={previewImage}
        />
      </Modal>
    </>
  );
}

export default ImagePreview;
